import { z } from "zod";
import { db } from "@/lib/db";
import { body, clientIp, ok, rateLimit, route, ApiError } from "@/lib/api";
import { validReceipt } from "@/lib/auth";

/**
 * Only the real browser push services are accepted, so nobody can make our server send requests to
 * an address of their choice.
 */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /^push\.api\.chrome\.google\.com$/];
const isPushService = (u: string) => {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && PUSH_HOSTS.some((h) => h.test(url.hostname));
  } catch {
    return false;
  }
};

const Sub = z.object({
  subscription: z.object({
    endpoint: z.string().max(1000).refine(isPushService, "Unsupported push service"),
    keys: z.object({ p256dh: z.string().min(20).max(200), auth: z.string().min(8).max(100) }),
  }),
  platform: z.enum(["ANDROID", "IOS", "DESKTOP", "OTHER"]).optional(),
  installed: z.boolean().optional(),
  // Guests: follow one order (from the order-confirmed page, which holds the receipt token).
  orderNumber: z.string().max(40).optional(),
  receipt: z.string().max(200).optional(),
});

/** Save (or refresh) this phone's notification subscription. Called on "Turn on notifications" and on each app start. */
export const POST = route(async (req, { user }) => {
  rateLimit(`push:${clientIp(req)}`, 30, 10 * 60_000);
  const b = await body(req, Sub);
  let email: string | undefined;
  if (b.orderNumber) {
    const o = await db.order.findUnique({ where: { orderNumber: b.orderNumber }, select: { email: true, userId: true } });
    const allowed = o && (validReceipt(b.orderNumber, b.receipt) || (user && o.userId === user.id));
    if (!allowed) throw new ApiError(403, "We couldn't link this order. Sign in or use the link in your order email.");
    email = o.email.toLowerCase();
  }
  const { endpoint, keys } = b.subscription;
  const data = {
    p256dh: keys.p256dh,
    auth: keys.auth,
    failCount: 0,
    ...(user ? { userId: user.id } : {}),
    ...(email ? { email } : {}),
    ...(b.platform ? { platform: b.platform } : {}),
    ...(b.installed ? { installed: true } : {}),
  };
  await db.pushSubscription.upsert({ where: { endpoint }, create: { endpoint, ...data }, update: data });
  return ok({ subscribed: true, followingOrder: !!email });
});

/** Turn notifications off for this phone. */
export const DELETE = route(async (req) => {
  const { endpoint } = await body(req, z.object({ endpoint: z.string().max(1000) }));
  await db.pushSubscription.deleteMany({ where: { endpoint } });
  return ok({ subscribed: false });
});
