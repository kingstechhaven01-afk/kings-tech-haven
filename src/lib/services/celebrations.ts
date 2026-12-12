// "Make customers family": birthdays, monthly welcomes and the once-a-day job that sends wishes.
// Free channels only: on-site greetings always work; emails go out only when RESEND_API_KEY is set;
// the owner gets a daily "birthdays today" alert on the free ntfy phone app (same channel as order alerts).
import { randomBytes } from "node:crypto";
import { db } from "../db";
import { SITE } from "../site";
import { sendMail } from "../mailer";
import { broadcast, pushToPerson } from "../push";
import { getSettings } from "../settings";
import { getOrderAlertTopic } from "../notify";
import { formatNaira } from "../format";
import { activePromo, activeSeason, getCampaigns, lagosToday, MONTHS, publicPromo, type Campaigns, type PublicPromo } from "../campaigns";

export type BirthdayInput = { day: number; month: number; year?: number | null };

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function validBirthday(b: Partial<BirthdayInput> | null | undefined): b is BirthdayInput {
  if (!b || !b.day || !b.month) return false;
  if (b.month < 1 || b.month > 12 || b.day < 1 || b.day > DAYS_IN_MONTH[b.month - 1]) return false;
  const thisYear = new Date().getFullYear();
  return b.year == null || (b.year >= 1900 && b.year <= thisYear);
}

/** Saves (or updates) a birthday. One row per email; an account's row follows the account. */
export async function saveBirthday(input: BirthdayInput & { email: string; userId?: string | null; name: string; phone?: string | null; source: string }) {
  if (!validBirthday(input)) return null;
  const email = input.email.trim().toLowerCase();
  const data = { name: input.name.trim().slice(0, 100), phone: input.phone || null, day: input.day, month: input.month, year: input.year ?? null, source: input.source };
  const byUser = input.userId ? await db.birthday.findUnique({ where: { userId: input.userId } }) : null;
  if (byUser) {
    const sameDate = byUser.day === data.day && byUser.month === data.month;
    return db.birthday.update({ where: { id: byUser.id }, data: { ...data, phone: data.phone ?? byUser.phone, ...(sameDate ? {} : { lastGreetedYear: null, lastCouponCode: null }) } });
  }
  const existing = await db.birthday.findUnique({ where: { email } });
  // A guest checkout must never overwrite a date the customer set themselves on their account.
  if (existing && existing.userId && input.source === "CHECKOUT" && existing.userId !== input.userId) return existing;
  return db.birthday.upsert({
    where: { email },
    create: { ...data, email, userId: input.userId ?? null },
    update: { ...data, userId: input.userId ?? existing?.userId ?? null, phone: data.phone ?? existing?.phone ?? null },
  });
}

export const getBirthdayForUser = (userId: string) => db.birthday.findUnique({ where: { userId } });

/** 29 Feb birthdays are celebrated on 28 Feb in other years. */
export function isBirthdayToday(b: { day: number; month: number }, now = new Date()) {
  const t = lagosToday(now);
  if (b.month !== t.m) return false;
  if (b.day === t.d) return true;
  const leap = (t.y % 4 === 0 && t.y % 100 !== 0) || t.y % 400 === 0;
  return b.month === 2 && b.day === 29 && t.d === 28 && !leap;
}

function daysUntil(b: { day: number; month: number }, now = new Date()) {
  const t = lagosToday(now);
  const today = Date.UTC(t.y, t.m - 1, t.d);
  let next = Date.UTC(t.y, b.month - 1, b.day);
  if (next < today) next = Date.UTC(t.y + 1, b.month - 1, b.day);
  return Math.round((next - today) / 86_400_000);
}

export const waLink = (phone: string) => `https://wa.me/234${phone.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "")}`;

export async function upcomingBirthdays(withinDays = 31) {
  const all = await db.birthday.findMany();
  const { y } = lagosToday();
  return all
    .map((b) => {
      const inDays = isBirthdayToday(b) ? 0 : daysUntil(b);
      const t = lagosToday();
      const nextYear = inDays === 0 || b.month > t.m || (b.month === t.m && b.day >= t.d) ? y : y + 1;
      return { ...b, inDays, turning: b.year ? nextYear - b.year : null, whatsapp: b.phone ? waLink(b.phone) : null };
    })
    .filter((b) => b.inDays <= withinDays)
    .sort((a, b) => a.inDays - b.inDays || a.name.localeCompare(b.name));
}

/** Creates this year's personal birthday code (single use, short expiry). Safe to call repeatedly. */
export async function ensureBirthdayTreat(b: { id: string; name: string; lastGreetedYear: number | null; lastCouponCode: string | null }, c: Campaigns) {
  const { y } = lagosToday();
  if (b.lastGreetedYear === y) return b.lastCouponCode;
  let code: string | null = null;
  if (c.birthday.couponEnabled && c.birthday.couponValue > 0) {
    const first = b.name.split(/\s+/)[0].toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8) || "KING";
    code = `HBD-${first}-${randomBytes(2).toString("hex").toUpperCase()}`;
    const endsAt = new Date(Date.now() + Math.max(1, c.birthday.couponDays) * 86_400_000);
    await db.coupon.create({
      data: {
        code,
        description: `Birthday treat for ${b.name} (${y})`,
        type: c.birthday.couponType,
        value: c.birthday.couponValue,
        minSubtotal: c.birthday.couponMinSubtotal,
        maxDiscount: c.birthday.couponMaxDiscount,
        usageLimit: 1,
        endsAt,
        isActive: true,
      },
    });
  }
  // Only the first caller wins, so two visits at the same moment don't create two greetings.
  const res = await db.birthday.updateMany({ where: { id: b.id, OR: [{ lastGreetedYear: null }, { lastGreetedYear: { not: y } }] }, data: { lastGreetedYear: y, lastCouponCode: code } });
  if (res.count === 0) {
    if (code) await db.coupon.delete({ where: { code } }).catch(() => {});
    return (await db.birthday.findUnique({ where: { id: b.id } }))?.lastCouponCode ?? null;
  }
  return code;
}

export function treatText(c: Campaigns) {
  const t = c.birthday;
  if (!t.couponEnabled || t.couponValue <= 0) return null;
  const off = t.couponType === "PERCENT" ? `${t.couponValue}% off` : `${formatNaira(t.couponValue)} off`;
  return `${off}${t.couponMinSubtotal ? ` any order from ${formatNaira(t.couponMinSubtotal)}` : " your next order"}, valid for ${t.couponDays} days`;
}

// ── What a visitor/customer should see right now (website banner and future app) ──
export type Greeting = {
  season: { theme: string; name: string; greeting: string; end: string } | null;
  promo: PublicPromo | null;
  monthly: { key: string; month: string; title: string; message: string } | null;
  birthday: { key: string; firstName: string; title: string; message: string; code: string | null; treat: string | null } | null;
};

export async function getGreeting(user: { id: string; firstName: string } | null): Promise<Greeting> {
  const c = await getCampaigns();
  const t = lagosToday();
  const season = activeSeason(c);
  const name = user?.firstName?.trim();
  let birthday: Greeting["birthday"] = null;
  if (user && c.birthday.enabled) {
    const b = await getBirthdayForUser(user.id);
    if (b && isBirthdayToday(b)) {
      const code = await ensureBirthdayTreat(b, c);
      birthday = { key: `bday-${t.y}`, firstName: name || b.name.split(" ")[0], title: `Happy Birthday, ${name || b.name.split(" ")[0]}!`, message: c.birthday.message, code, treat: code ? treatText(c) : null };
    }
  }
  const monthly =
    c.monthly.enabled && t.d <= Math.max(1, c.monthly.days)
      ? { key: `month-${t.y}-${t.m}`, month: MONTHS[t.m - 1], title: `Welcome to ${MONTHS[t.m - 1]}${name ? `, ${name}` : ""}!`, message: c.monthly.message }
      : null;
  return {
    season: season ? { theme: season.theme, name: season.name, greeting: season.greeting, end: season.end } : null,
    promo: publicPromo(activePromo(c)),
    monthly,
    birthday,
  };
}

// ── Emails ──
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

async function brandedEmail(heading: string, paragraphs: string[], extra = "") {
  const s = await getSettings();
  return `<div style="font-family:Poppins,Arial,sans-serif;max-width:560px;margin:auto;color:#00084F">
  <div style="background:#00084F;color:#fff;padding:20px 24px;border-radius:16px 16px 0 0"><b style="font-size:18px;letter-spacing:.5px">KING'S TECH HAVEN</b><br><span style="opacity:.75;font-size:12px">${esc(s.tagline)}</span></div>
  <div style="border:1px solid #e6e9f5;border-top:0;padding:24px;border-radius:0 0 16px 16px">
  <h2 style="margin:0 0 12px">${esc(heading)}</h2>
  ${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.6">${esc(p)}</p>`).join("")}
  ${extra}
  <p><a href="${SITE.url}" style="background:#152CFF;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block">Visit the store</a></p>
  <p style="font-size:13px;color:#5b6190">Call or WhatsApp ${esc(s.phone)} · ${esc(s.email)}<br>${esc(s.address)}</p></div></div>`;
}

async function sendBirthdayEmail(b: { email: string; name: string }, code: string | null, c: Campaigns) {
  const first = b.name.split(" ")[0];
  const treat = code ? treatText(c) : null;
  const extra = code
    ? `<div style="background:#f3f5ff;border-radius:12px;padding:16px;margin:16px 0;text-align:center">Your birthday treat<br><b style="font-size:22px;letter-spacing:2px">${esc(code)}</b><br><span style="font-size:13px">${esc(treat ?? "")}. Enter it at checkout.</span></div>`
    : "";
  const html = await brandedEmail(`Happy Birthday, ${first}!`, [c.birthday.message], extra);
  return sendMail({ to: b.email, subject: `Happy Birthday, ${first}! 🎂 From King's Tech Haven`, html });
}

// ── The once-a-day job ──
const DAILY_KEY = "jobs.dailyRun";
const MONTHLY_KEY = "jobs.monthlyEmail";
const MAX_EMAILS_PER_DAY = 80; // Resend free plan allows 100 a day

/** Runs at most once per Nigerian day. Triggered by the first visit of the day (and by /api/v1/cron/daily). */
export async function runDailyJobsOnce(force = false) {
  const { iso } = lagosToday();
  if (!force) {
    const row = await db.setting.findUnique({ where: { key: DAILY_KEY } });
    if (row?.value === iso) return { skipped: true };
    if (row) {
      const claimed = await db.setting.updateMany({ where: { key: DAILY_KEY, value: row.value }, data: { value: iso } });
      if (claimed.count === 0) return { skipped: true };
    } else {
      try {
        await db.setting.create({ data: { key: DAILY_KEY, value: iso } });
      } catch {
        return { skipped: true };
      }
    }
  }
  const result = { skipped: false, birthdays: 0, birthdayEmails: 0, monthlyEmails: 0, birthdayPushes: 0, monthlyPush: 0 };
  const c = await getCampaigns();
  const emailOn = !!process.env.RESEND_API_KEY;

  if (c.birthday.enabled) {
    const today = (await db.birthday.findMany()).filter((b) => isBirthdayToday(b));
    result.birthdays = today.length;
    for (const b of today) {
      const code = await ensureBirthdayTreat(b, c);
      // Free birthday wish on their phone (works even without the email service).
      const pushed = await pushToPerson(
        { userId: b.userId, email: b.email },
        { title: `Happy Birthday, ${b.name.split(" ")[0]}! 🎂`, body: code ? `${c.birthday.message.slice(0, 200)} Your treat code: ${code}` : c.birthday.message.slice(0, 300), url: "/", tag: "birthday" },
      ).catch((e) => (console.error("[birthday push]", e), { sent: 0 }));
      if (pushed.sent) result.birthdayPushes++;
      if (emailOn && c.birthday.sendEmail) {
        const r = await sendBirthdayEmail(b, code, c).catch(() => ({ sent: false }));
        if (r.sent) result.birthdayEmails++;
      }
    }
    if (today.length) await alertOwnerOfBirthdays(today).catch((e) => console.error("[birthday-alert]", e));
  }

  if (c.monthly.enabled) result.monthlyPush = await sendMonthlyPush(c).catch((e) => (console.error("[monthly-push]", e), 0));
  if (emailOn && c.monthly.enabled && c.monthly.sendEmail) result.monthlyEmails = await sendMonthlyEmails(c).catch((e) => (console.error("[monthly-email]", e), 0));
  return result;
}

async function alertOwnerOfBirthdays(people: { name: string; phone: string | null; email: string }[]) {
  const topic = await getOrderAlertTopic();
  const body = people.map((p) => `• ${p.name}${p.phone ? ` · ${p.phone}` : ""} · ${p.email}`).join("\n") + "\n\nSend them a personal WhatsApp wish from Admin → Celebrations.";
  const first = people.find((p) => p.phone);
  await fetch(`https://ntfy.sh/${topic}`, {
    method: "POST",
    body,
    headers: {
      Title: `Birthdays today: ${people.length} customer${people.length > 1 ? "s" : ""}`,
      Tags: "birthday",
      Click: `${SITE.url}/admin/celebrations`,
      ...(first?.phone ? { Actions: `view, WhatsApp ${first.name.split(" ")[0].replace(/[,;]/g, "")}, ${waLink(first.phone)}; view, Open list, ${SITE.url}/admin/celebrations` } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
}

async function sendMonthlyEmails(c: Campaigns) {
  const t = lagosToday();
  if (t.d > Math.max(1, c.monthly.days)) return 0;
  const monthKey = `${t.y}-${t.m}`;
  const row = await db.setting.findUnique({ where: { key: MONTHLY_KEY } });
  let state = { month: monthKey, offset: 0, done: false };
  try {
    const saved = row ? JSON.parse(row.value) : null;
    if (saved?.month === monthKey) state = saved;
  } catch {}
  if (state.done) return 0;

  const [users, subs] = await Promise.all([
    db.user.findMany({ where: { role: "CUSTOMER", isActive: true }, select: { email: true, firstName: true } }),
    db.newsletterSubscriber.findMany({ select: { email: true } }),
  ]);
  const people = new Map<string, string>();
  for (const s of subs) people.set(s.email.toLowerCase(), "");
  for (const u of users) people.set(u.email.toLowerCase(), u.firstName);
  const list = [...people.entries()].sort(([a], [b]) => a.localeCompare(b));
  const batch = list.slice(state.offset, state.offset + MAX_EMAILS_PER_DAY);
  const month = MONTHS[t.m - 1];
  let sent = 0;
  for (const [email, first] of batch) {
    const html = await brandedEmail(`Welcome to ${month}${first ? `, ${first}` : ""}!`, [c.monthly.message]);
    const r = await sendMail({ to: email, subject: `Welcome to ${month} from King's Tech Haven`, html }).catch(() => ({ sent: false }));
    if (r.sent) sent++;
  }
  state = { month: monthKey, offset: state.offset + batch.length, done: state.offset + batch.length >= list.length };
  const value = JSON.stringify(state);
  await db.setting.upsert({ where: { key: MONTHLY_KEY }, create: { key: MONTHLY_KEY, value }, update: { value } });
  return sent;
}

/** One "Welcome to <month>" notification to every app user, once per month (free, unlike email). */
const MONTHLY_PUSH_KEY = "jobs.monthlyPush";
async function sendMonthlyPush(c: Campaigns) {
  const t = lagosToday();
  const monthKey = `${t.y}-${t.m}`;
  const row = await db.setting.findUnique({ where: { key: MONTHLY_PUSH_KEY } });
  if (row?.value === monthKey) return 0;
  await db.setting.upsert({ where: { key: MONTHLY_PUSH_KEY }, create: { key: MONTHLY_PUSH_KEY, value: monthKey }, update: { value: monthKey } });
  if (t.d > Math.max(1, c.monthly.days)) return 0; // month already well under way: skip, try again next month
  const r = await broadcast({ title: `Welcome to ${MONTHS[t.m - 1]}! 👑`, body: c.monthly.message.slice(0, 300), url: "/", tag: "monthly" }, "ALL", "Automatic monthly welcome");
  return r.sent;
}
