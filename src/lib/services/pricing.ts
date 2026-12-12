import { db } from "../db";
import { activePromo, getCampaigns, giftImage, qualifiesForPromo } from "../campaigns";
import { getLoyaltySettings, pointsFor, redemptionLimit } from "./loyalty";

export type QuoteInput = {
  items: { productId: string; quantity: number }[];
  couponCode?: string | null;
  deliveryMethod?: "DELIVERY" | "PICKUP";
  state?: string | null;
  city?: string | null;
  /** Signed-in customer (for King Points). Never taken from the request body. */
  userId?: string | null;
  usePoints?: boolean;
};

export type QuoteLine = {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  image: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  problem?: string;
};

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();
const splitList = (s?: string | null) => (s ?? "").split(",").map(norm).filter(Boolean);

export async function findDeliveryZone(state?: string | null, city?: string | null) {
  if (!state) return null;
  const zones = await db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const s = norm(state);
  const c = norm(city);
  const matchesState = (z: (typeof zones)[number]) => splitList(z.states).some((x) => x === s || x === "*");
  const cityZone = zones.find((z) => matchesState(z) && z.cityMatch && splitList(z.cityMatch).some((x) => c.includes(x)));
  if (cityZone) return cityZone;
  return (
    zones.find((z) => !z.cityMatch && splitList(z.states).includes(s)) ??
    zones.find((z) => !z.cityMatch && splitList(z.states).includes("*")) ??
    null
  );
}

export async function validateCoupon(code: string | null | undefined, subtotal: number) {
  if (!code) return { coupon: null, discount: 0, message: undefined as string | undefined };
  const coupon = await db.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  const now = new Date();
  if (!coupon || !coupon.isActive) return { coupon: null, discount: 0, message: "That promo code is not valid." };
  if (coupon.startsAt && coupon.startsAt > now) return { coupon: null, discount: 0, message: "That promo code is not active yet." };
  if (coupon.endsAt && coupon.endsAt < now) return { coupon: null, discount: 0, message: "That promo code has expired." };
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit)
    return { coupon: null, discount: 0, message: "That promo code has been fully used." };
  if (subtotal < coupon.minSubtotal)
    return { coupon: null, discount: 0, message: `Spend at least ₦${coupon.minSubtotal.toLocaleString()} to use this code.` };
  let discount = coupon.type === "PERCENT" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { coupon, discount, message: undefined };
}

/** Server-side price calculation. Never trust prices sent from a browser or app. */
export async function quote(input: QuoteInput) {
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const products = await db.product.findMany({
    where: { id: { in: ids } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: { select: { slug: true, parent: { select: { slug: true } } } } },
  });
  const promo = activePromo(await getCampaigns());

  const lines: QuoteLine[] = [];
  for (const item of input.items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p) continue;
    const qty = Math.max(1, Math.min(20, Math.floor(item.quantity)));
    let problem: string | undefined;
    if (p.status !== "ACTIVE") problem = "No longer available";
    else if (p.stock <= 0) problem = "Out of stock";
    else if (qty > p.stock) problem = `Only ${p.stock} left in stock`;
    lines.push({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      sku: p.sku,
      image: p.images[0]?.url ?? null,
      unitPrice: p.price,
      quantity: qty,
      lineTotal: p.price * qty,
      stock: p.stock,
      problem,
    });
  }

  // Seasonal gift promo (e.g. free laptop bag + wireless mouse with every laptop): one set per qualifying item.
  const qualifying = promo
    ? lines.filter((l) => !l.problem && qualifiesForPromo(promo, { name: l.name, category: products.find((x) => x.id === l.productId)?.category })).reduce((n, l) => n + l.quantity, 0)
    : 0;
  const gifts = promo && qualifying ? promo.gifts.map((name, i) => ({ name, quantity: qualifying, promo: promo.title, image: giftImage(promo, i) })) : [];

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const { coupon, discount, message: couponMessage } = await validateCoupon(input.couponCode, subtotal);

  let shippingFee = 0;
  let zone: Awaited<ReturnType<typeof findDeliveryZone>> = null;
  let deliveryMessage: string | undefined;
  if (input.deliveryMethod === "DELIVERY") {
    zone = await findDeliveryZone(input.state, input.city);
    if (input.state && !zone) deliveryMessage = "We'll confirm the delivery fee for your location by phone.";
    if (zone) shippingFee = zone.freeAbove != null && subtotal - discount >= zone.freeAbove ? 0 : zone.fee;
  }

  // King Points: what this basket earns, and what the customer may spend (capped to protect profit).
  const loyalty = await getLoyaltySettings();
  let points: null | { balance: number; maxPoints: number; maxNaira: number; applied: number; discount: number; minRedeemPoints: number; pointValueNaira: number } = null;
  let pointsDiscount = 0;
  let pointsApplied = 0;
  if (loyalty.enabled && input.userId) {
    const [acct, floors] = await Promise.all([
      db.loyaltyAccount.findUnique({ where: { userId: input.userId }, select: { balance: true } }),
      db.productPricing.findMany({ where: { productId: { in: ids } }, select: { productId: true, floorPrice: true } }),
    ]);
    const balance = acct?.balance ?? 0;
    // Lines without a private floor price count at their selling price, so points can't eat into them either way beyond the % cap.
    const floorTotal = floors.length ? lines.reduce((sum, l) => sum + (floors.find((f) => f.productId === l.productId)?.floorPrice ?? 0) * l.quantity, 0) : 0;
    const limit = redemptionLimit(balance, subtotal - discount, floorTotal, loyalty);
    if (input.usePoints && limit.maxPoints > 0) {
      pointsApplied = limit.maxPoints;
      pointsDiscount = limit.maxNaira;
    }
    points = { balance, ...limit, applied: pointsApplied, discount: pointsDiscount, minRedeemPoints: loyalty.minRedeemPoints, pointValueNaira: loyalty.pointValueNaira };
  }
  const pointsToEarn = pointsFor(subtotal - discount - pointsDiscount, loyalty);

  return {
    lines,
    subtotal,
    discount,
    points,
    pointsDiscount,
    pointsApplied,
    pointsToEarn,
    couponCode: coupon?.code ?? null,
    couponId: coupon?.id ?? null,
    couponMessage,
    shippingFee,
    zone: zone ? { id: zone.id, name: zone.name, etaText: zone.etaText, fee: zone.fee, freeAbove: zone.freeAbove } : null,
    deliveryMessage,
    total: subtotal - discount - pointsDiscount + shippingFee,
    gifts,
    hasProblems: lines.some((l) => l.problem) || lines.length === 0,
  };
}

export type Quote = Awaited<ReturnType<typeof quote>>;
