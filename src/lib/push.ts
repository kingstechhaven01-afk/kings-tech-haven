import webpush from "web-push";
import { after } from "next/server";
import { db } from "./db";
import { SITE } from "./site";

/**
 * Free web push notifications (Stage 3 installable app).
 *
 * Phones that tap "Turn on notifications" are saved in the PushSubscription table. We send through the
 * browser makers' own free push services (Google for Android/Chrome, Apple for iPhone, Mozilla…) using
 * the open "VAPID" standard: no account, no monthly fee, no Firebase project needed.
 *
 * Keys: set VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY on the server to fix them yourself
 * (`npx web-push generate-vapid-keys`). If they are not set, a key pair is created automatically the
 * first time and kept in the Settings table, so it survives redeploys. NEVER change the keys once
 * customers have subscribed: every existing subscription would stop working.
 *
 * Sending never throws and never blocks checkout or admin actions: failures are only logged.
 * Dead subscriptions (the person uninstalled or blocked notifications) are removed automatically.
 */

export type PushMessage = {
  title: string;
  body: string;
  url?: string | null; // where a tap opens, e.g. /product/iphone-15
  image?: string | null; // optional large picture (Android/desktop)
  tag?: string; // same tag = replaces the older notification instead of stacking
};

const KEY_PUBLIC = "push.vapidPublic";
const KEY_PRIVATE = "push.vapidPrivate";
let cached: { publicKey: string; privateKey: string } | null = null;

export async function getVapidKeys() {
  if (cached) return cached;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    cached = { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
    return cached;
  }
  const rows = await db.setting.findMany({ where: { key: { in: [KEY_PUBLIC, KEY_PRIVATE] } } });
  const pub = rows.find((r) => r.key === KEY_PUBLIC)?.value;
  const priv = rows.find((r) => r.key === KEY_PRIVATE)?.value;
  if (pub && priv) return (cached = { publicKey: pub, privateKey: priv });
  const fresh = webpush.generateVAPIDKeys();
  // createMany + skipDuplicates is not on SQLite, so insert one by one and re-read: if two servers raced,
  // the first pair saved wins for both.
  for (const [key, value] of [[KEY_PUBLIC, fresh.publicKey], [KEY_PRIVATE, fresh.privateKey]] as const) {
    await db.setting.upsert({ where: { key }, create: { key, value }, update: {} });
  }
  const again = await db.setting.findMany({ where: { key: { in: [KEY_PUBLIC, KEY_PRIVATE] } } });
  cached = { publicKey: again.find((r) => r.key === KEY_PUBLIC)!.value, privateKey: again.find((r) => r.key === KEY_PRIVATE)!.value };
  return cached;
}

function contact() {
  return process.env.VAPID_SUBJECT || `mailto:${process.env.ADMIN_NOTIFY_EMAIL || "kingstechhaven01@gmail.com"}`;
}

const absolute = (u?: string | null) => (!u ? undefined : /^https?:\/\//.test(u) ? u : `${SITE.url}${u.startsWith("/") ? "" : "/"}${u}`);

type Sub = { id: string; endpoint: string; p256dh: string; auth: string };

/** Sends one message to a list of subscriptions. Returns how many phones accepted it. */
export async function sendPush(subs: Sub[], msg: PushMessage): Promise<{ sent: number; failed: number }> {
  if (!subs.length) return { sent: 0, failed: 0 };
  let keys: Awaited<ReturnType<typeof getVapidKeys>>;
  try {
    keys = await getVapidKeys();
  } catch (e) {
    console.error("[push] keys", e);
    return { sent: 0, failed: subs.length };
  }
  const payload = JSON.stringify({
    title: msg.title.slice(0, 120),
    body: msg.body.slice(0, 400),
    url: msg.url || "/",
    image: absolute(msg.image),
    tag: msg.tag,
  });
  const options = { vapidDetails: { subject: contact(), publicKey: keys.publicKey, privateKey: keys.privateKey }, TTL: 60 * 60 * 24 * 3, timeout: 10_000 };
  let sent = 0, failed = 0;
  const gone: string[] = [], ok: string[] = [], bad: string[] = [];
  // Small batches so a big list doesn't open hundreds of connections at once on a free server.
  for (let i = 0; i < subs.length; i += 20) {
    const batch = subs.slice(i, i + 20);
    const results = await Promise.allSettled(batch.map((s) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, options)));
    results.forEach((r, j) => {
      const s = batch[j];
      if (r.status === "fulfilled") return sent++, ok.push(s.id);
      failed++;
      const code = (r.reason as { statusCode?: number })?.statusCode;
      if (code === 404 || code === 410) gone.push(s.id); // unsubscribed / app removed
      else bad.push(s.id), console.error("[push]", code ?? "", (r.reason as Error)?.message);
    });
  }
  await Promise.allSettled([
    gone.length ? db.pushSubscription.deleteMany({ where: { id: { in: gone } } }) : null,
    ok.length ? db.pushSubscription.updateMany({ where: { id: { in: ok } }, data: { lastSuccessAt: new Date(), failCount: 0 } }) : null,
    bad.length ? db.pushSubscription.updateMany({ where: { id: { in: bad } }, data: { failCount: { increment: 1 } } }) : null,
  ]);
  // A subscription that keeps failing for other reasons is dropped after 10 tries.
  if (bad.length) await db.pushSubscription.deleteMany({ where: { id: { in: bad }, failCount: { gte: 10 } } }).catch(() => {});
  return { sent, failed };
}

const SUB_FIELDS = { id: true, endpoint: true, p256dh: true, auth: true } as const;

/** Every phone of one customer: signed-in phones, plus guest phones that followed an order with this email. */
export async function pushToPerson(who: { userId?: string | null; email?: string | null }, msg: PushMessage) {
  const or = [
    ...(who.userId ? [{ userId: who.userId }] : []),
    ...(who.email ? [{ email: who.email.toLowerCase() }, { user: { email: who.email.toLowerCase() } }] : []),
  ];
  if (!or.length) return { sent: 0, failed: 0 };
  const subs = await db.pushSubscription.findMany({ where: { OR: or }, select: SUB_FIELDS });
  return sendPush(subs, msg);
}

/** Phones of the owner and staff (signed in as admin/staff when they turned notifications on). */
export async function pushToStaff(msg: PushMessage) {
  const subs = await db.pushSubscription.findMany({ where: { user: { role: { in: ["ADMIN", "STAFF"] }, isActive: true } }, select: SUB_FIELDS });
  return sendPush(subs, msg);
}

export type Audience = "ALL" | "CUSTOMERS" | "STAFF";

export function audienceWhere(a: Audience) {
  if (a === "STAFF") return { user: { role: { in: ["ADMIN", "STAFF"] } } };
  if (a === "CUSTOMERS") return { user: { role: "CUSTOMER" } };
  return {};
}

/** Admin broadcast (deals, new arrivals, greetings). Logged in PushBroadcast. */
export async function broadcast(msg: PushMessage, audience: Audience = "ALL", sentBy?: string) {
  const subs = await db.pushSubscription.findMany({ where: audienceWhere(audience), select: SUB_FIELDS });
  const r = await sendPush(subs, msg);
  await db.pushBroadcast.create({ data: { title: msg.title, body: msg.body, url: msg.url ?? null, image: msg.image ?? null, audience, sent: r.sent, failed: r.failed, sentBy: sentBy ?? null } });
  return r;
}

/**
 * Pushes an in-app Notification row (price drop, points, referral…) to the customer's phones.
 * Waits a moment and re-reads the row, so nothing is sent if the database change that created it was undone.
 */
export function pushNotificationRow(notificationId: string, delayMs = 1500) {
  const send = async () => {
    await new Promise((r) => setTimeout(r, delayMs));
    try {
      const n = await db.notification.findUnique({ where: { id: notificationId } });
      if (!n) return;
      await pushToPerson({ userId: n.userId }, { title: n.title, body: n.body ?? "", url: n.href ?? "/account", tag: `n-${n.type}` });
    } catch (e) {
      console.error("[push] notification", e);
    }
  };
  // after() keeps serverless hosts (Vercel) running until the push is sent; outside a request, just run it.
  try { after(send); } catch { void send(); }
}
