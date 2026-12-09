/**
 * KING'S TECH HAVEN PRICING RULES (owner's rules, December 2026)
 *
 * We start from the current Nigerian MARKET price of each item (what it sells for on Jumia, Slot,
 * Konga, Jiji and in Computer Village), then add our gain:
 *
 *   Items from ₦300,000 up:   list price = market + ₦150,000 (₦250,000 on items of ₦2,000,000+)
 *                             so there is room to negotiate.
 *   Lowest you should accept (the "floor", only admins see it):
 *                             market + ₦50,000 (under ₦1M), + ₦70,000 (₦1M–₦2M), + ₦100,000 (₦2M+).
 *                             Aim to close at ₦100,000+ profit; go down to the floor only when needed.
 *   Small items under ₦300,000 (mice, chargers, earbuds): a ₦150k gain would price us out, so
 *                             list price = market + 35%, floor = market + 12% (at least ₦5,000).
 *
 * Schools, offices and churches buying 5+ units: quote per unit, between the floor and list price.
 * Change the numbers below and the whole catalogue follows on the next catalogue update.
 */
const roundTo = (n: number, step: number) => Math.round(n / step) * step;

export function listPrice(market: number): number {
  if (market >= 2_000_000) return roundTo(market + 250_000, 5_000);
  if (market >= 300_000) return roundTo(market + 150_000, 5_000);
  return roundTo(market * 1.35, 500);
}

export function floorPrice(market: number): number {
  if (market >= 2_000_000) return market + 100_000;
  if (market >= 1_000_000) return market + 70_000;
  if (market >= 300_000) return market + 50_000;
  return roundTo(Math.max(market * 1.12, market + 5_000), 500);
}

export const BULK_NOTE =
  "Buying 5 or more for a school, office or church? Call or WhatsApp 08073066957 for a bulk price per unit.";
