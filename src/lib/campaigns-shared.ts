// Pure campaign types and helpers, safe to use in the browser (no database access here).
export const TZ = "Africa/Lagos";

export type Season = { id: string; name: string; theme: "christmas" | "easter" | "independence" | "valentine" | "ramadan"; start: string; end: string; enabled: boolean; greeting: string };
export type GiftPromo = {
  enabled: boolean;
  title: string; // e.g. "December Special"
  start: string;
  end: string;
  gifts: string[]; // e.g. ["Laptop bag", "Wireless mouse"]
  giftImages?: string[]; // picture for each gift, same order as gifts (uploaded in Admin → Celebrations)
  categories: string[]; // category slugs that qualify (sub-categories of these qualify too)
  keywords: string[]; // product names containing any of these also qualify (e.g. gaming laptops)
  badge: string; // short label on product cards
};
export type MonthlyWelcome = { enabled: boolean; days: number; message: string; sendEmail: boolean };
export type BirthdayTreat = { enabled: boolean; message: string; couponEnabled: boolean; couponType: "FIXED" | "PERCENT"; couponValue: number; couponMinSubtotal: number; couponMaxDiscount: number | null; couponDays: number; sendEmail: boolean };

export type Campaigns = { seasons: Season[]; promo: GiftPromo; monthly: MonthlyWelcome; birthday: BirthdayTreat };

// ── Nigerian-time date helpers ──
/** Today's date in Lagos as { y, m (1-12), d, iso "YYYY-MM-DD" }. */
export function lagosToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const y = get("year"), m = get("month"), d = get("day");
  return { y, m, d, iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` };
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const inRange = (iso: string, start: string, end: string) => !!start && !!end && iso >= start && iso <= end;

export function activeSeason(c: Campaigns, now = new Date()): Season | null {
  const { iso } = lagosToday(now);
  return c.seasons.find((s) => s.enabled && inRange(iso, s.start, s.end)) ?? null;
}

export function activePromo(c: Campaigns, now = new Date()): GiftPromo | null {
  const p = c.promo;
  return p.enabled && p.gifts.length > 0 && inRange(lagosToday(now).iso, p.start, p.end) ? p : null;
}

/** The public part of the promo, safe for the browser/app. */
export type PublicPromo = { title: string; gifts: string[]; giftImages: string[]; categories: string[]; keywords: string[]; badge: string; end: string };
export const publicPromo = (p: GiftPromo | null): PublicPromo | null =>
  p ? { title: p.title, gifts: p.gifts, giftImages: p.gifts.map((g, i) => giftImage(p, i)), categories: p.categories, keywords: p.keywords, badge: p.badge, end: p.end } : null;

/** Does a product qualify for the gift promo? Works on the server and in the browser. */
export function qualifiesForPromo(promo: Pick<GiftPromo, "categories" | "keywords"> | null, product: { name: string; category?: { slug: string; parent?: { slug: string } | null } | null }) {
  if (!promo) return false;
  const cats = promo.categories.map((c) => c.trim().toLowerCase()).filter(Boolean);
  const slug = product.category?.slug?.toLowerCase();
  const parent = product.category?.parent?.slug?.toLowerCase();
  if ((slug && cats.includes(slug)) || (parent && cats.includes(parent))) return true;
  const name = product.name.toLowerCase();
  return promo.keywords.some((k) => k.trim() && name.includes(k.trim().toLowerCase()));
}

/** e.g. ["Laptop bag","Wireless mouse"] -> "a free laptop bag and wireless mouse" */
export function giftPhrase(gifts: string[]) {
  const g = gifts.map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (g.length <= 1) return `a free ${g[0] ?? "gift"}`;
  return `a free ${g.slice(0, -1).join(", ")} and ${g[g.length - 1]}`;
}

export function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]?.slice(0, 3) ?? ""} ${y}`;
}

/** Picture for gift i: the uploaded one, else a built-in drawing for bags and mice, else a gift box. */
export function giftImage(p: Pick<GiftPromo, "gifts" | "giftImages">, i: number) {
  const own = p.giftImages?.[i]?.trim();
  if (own) return own;
  const name = p.gifts[i] ?? "";
  if (/bag|case|sleeve|backpack/i.test(name)) return "/promo/laptop-bag.svg";
  if (/mouse/i.test(name)) return "/promo/wireless-mouse.svg";
  return "/promo/gift-box.svg";
}
