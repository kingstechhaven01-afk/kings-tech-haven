import { db } from "../db";
import { productCardSelect, type ProductCard } from "./catalog";
import type { AdSlot } from "../constants";

/**
 * Sponsored placements sold to brands and distributors.
 * - Every placement is labelled "Sponsored" wherever it shows.
 * - Impressions are counted in the browser when the ad is actually seen (once per visit), clicks through
 *   /api/v1/ads/{id}/click, so the numbers are honest enough to show the brand.
 */
export type PublicAd = {
  id: string; slot: string; advertiser: string; title: string; subtitle: string | null; cta: string | null; image: string | null;
  href: string; // always the click counter, which forwards to the advertiser's link
  external: boolean;
};

const live = (now = new Date()) => ({
  isActive: true,
  AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
});

const toPublic = (a: { id: string; slot: string; advertiser: string; title: string; subtitle: string | null; cta: string | null; image: string | null; href: string | null }): PublicAd => ({
  id: a.id, slot: a.slot, advertiser: a.advertiser, title: a.title, subtitle: a.subtitle, cta: a.cta, image: a.image, href: `/api/v1/ads/${a.id}/click`,
  external: /^https?:\/\//i.test(a.href ?? ""),
});

/** Active banner ads for a slot. On category pages, ads aimed at that category come first, then site-wide ones. */
export async function getAds(slot: Exclude<AdSlot, "PRODUCT_BOOST">, opts: { category?: string; take?: number } = {}): Promise<PublicAd[]> {
  const rows = await db.adPlacement.findMany({
    where: { slot, ...live(), OR: [{ categorySlug: null }, ...(opts.category ? [{ categorySlug: opts.category }] : [])] },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    take: 10,
  });
  rows.sort((a, b) => Number(!!b.categorySlug) - Number(!!a.categorySlug));
  return rows.slice(0, opts.take ?? 1).map(toPublic);
}

export type SponsoredProduct = ProductCard & { adId: string; advertiser: string };

/** Boosted products for the top of a listing (max 2), only in-stock active products. */
export async function getSponsoredProducts(opts: { category?: string; take?: number } = {}): Promise<SponsoredProduct[]> {
  const ads = await db.adPlacement.findMany({
    where: { slot: "PRODUCT_BOOST", productId: { not: null }, ...live(), OR: [{ categorySlug: null }, ...(opts.category ? [{ categorySlug: opts.category }] : [])] },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    take: 6,
  });
  if (!ads.length) return [];
  const products = await db.product.findMany({
    where: { id: { in: ads.map((a) => a.productId!) }, status: "ACTIVE", stock: { gt: 0 } },
    select: { ...productCardSelect, category: { select: { name: true, slug: true, parent: { select: { slug: true } } } } },
  });
  const out: SponsoredProduct[] = [];
  for (const a of ads) {
    const p = products.find((x) => x.id === a.productId);
    // On a category page, a site-wide boost only shows if the product belongs there (no laptops among phone cases).
    if (p && opts.category && !a.categorySlug && p.category.slug !== opts.category && p.category.parent?.slug !== opts.category) continue;
    if (p && !out.some((o) => o.id === p.id)) out.push({ ...p, adId: a.id, advertiser: a.advertiser });
  }
  return out.slice(0, opts.take ?? 2);
}

/** Where a click on this ad should land. Product boosts open the product page. Returns null if unknown/off. */
export async function registerClick(id: string): Promise<string | null> {
  const a = await db.adPlacement.findUnique({ where: { id } });
  if (!a) return null;
  let dest = a.href;
  if (a.slot === "PRODUCT_BOOST" && a.productId) {
    const p = await db.product.findUnique({ where: { id: a.productId }, select: { slug: true } });
    dest = p ? `/product/${p.slug}` : dest;
  }
  if (!dest) return null;
  await db.adPlacement.update({ where: { id }, data: { clicks: { increment: 1 } } });
  return dest;
}

export async function registerImpressions(ids: string[]) {
  const unique = [...new Set(ids)].slice(0, 10);
  if (!unique.length) return 0;
  const r = await db.adPlacement.updateMany({ where: { id: { in: unique } }, data: { impressions: { increment: 1 } } });
  return r.count;
}

/** Dates from the admin form are whole days in Lagos time: start of the first day, end of the last day. */
export const adDate = (day: string | null | undefined, end = false) => (day ? new Date(`${day}T${end ? "23:59:59" : "00:00:00"}+01:00`) : null);

// ---- Rate card shown on /advertise (editable in Admin → Sponsored ads) ----
export type RateCard = { intro: string; rows: { slot: string; price: string; period: string; note: string }[] };
const RATE_KEY = "ads.rateCard";
export const DEFAULT_RATE_CARD: RateCard = {
  intro: "Put your brand in front of people who are ready to buy tech in Benin City and across Nigeria. Every placement is clearly marked Sponsored and comes with a simple report of views and clicks.",
  rows: [
    { slot: "Home page top banner", price: "On request", period: "", note: "Full-width banner right under the main showcase. Our most-seen spot." },
    { slot: "Home page middle banner", price: "On request", period: "", note: "Large card between our best sellers and deals." },
    { slot: "Category page banner", price: "On request", period: "", note: "Banner at the top of one category, e.g. Phones or Accessories." },
    { slot: "Sponsored product", price: "On request", period: "", note: "Your product shown first in its category, marked Sponsored." },
  ],
};

export async function getRateCard(): Promise<RateCard> {
  const row = await db.setting.findUnique({ where: { key: RATE_KEY } });
  if (!row) return DEFAULT_RATE_CARD;
  try {
    return { ...DEFAULT_RATE_CARD, ...JSON.parse(row.value) };
  } catch {
    return DEFAULT_RATE_CARD;
  }
}

export async function saveRateCard(card: RateCard) {
  const value = JSON.stringify(card);
  await db.setting.upsert({ where: { key: RATE_KEY }, create: { key: RATE_KEY, value }, update: { value } });
}
