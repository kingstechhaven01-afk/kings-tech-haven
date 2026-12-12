import { randomBytes } from "crypto";
import { pushNotificationRow } from "../push";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { ApiError } from "../api";

/**
 * King Points: loyalty, referrals and review rewards.
 *
 * Everything is measured in points; each point is worth `pointValueNaira` at checkout.
 * All numbers are editable in Admin → Rewards, and stored as one JSON row in the Setting table
 * (key "loyalty"), so the website and the future mobile apps always use the same rules.
 *
 * Profit protection (PEACE's pricing rules):
 *  - points can pay for at most `maxRedeemPercent` of an order and at most `maxRedeemNaira`;
 *  - points can never push an order below the private floor prices set in ProductPricing;
 *  - order points are only credited once the order is DELIVERED, and reversed if it is cancelled/refunded.
 */
export const loyaltySettingsSchema = z.object({
  enabled: z.boolean(),
  earnPointsPer1000: z.coerce.number().min(0).max(100), // points per ₦1,000 spent
  maxEarnPerOrder: z.coerce.number().int().min(0).max(10_000_000), // 0 = no cap
  pointValueNaira: z.coerce.number().int().min(1).max(1000), // ₦ value of one point
  minRedeemPoints: z.coerce.number().int().min(0).max(1_000_000),
  maxRedeemPercent: z.coerce.number().min(0).max(50),
  maxRedeemNaira: z.coerce.number().int().min(0).max(10_000_000),
  signupBonus: z.coerce.number().int().min(0).max(100_000),
  referralEnabled: z.boolean(),
  referrerReward: z.coerce.number().int().min(0).max(1_000_000),
  friendReward: z.coerce.number().int().min(0).max(1_000_000),
  referralMinOrder: z.coerce.number().int().min(0).max(100_000_000),
  reviewPoints: z.coerce.number().int().min(0).max(100_000),
  photoReviewPoints: z.coerce.number().int().min(0).max(100_000),
  reviewsNeedApproval: z.boolean(),
  priceDropAlerts: z.boolean(),
});
export type LoyaltySettings = z.infer<typeof loyaltySettingsSchema>;

export const LOYALTY_DEFAULTS: LoyaltySettings = {
  enabled: true,
  earnPointsPer1000: 1, // ₦500,000 laptop → 500 points = ₦5,000 back (1%)
  maxEarnPerOrder: 1_500, // big orders earn at most ₦15,000 in points
  pointValueNaira: 10,
  minRedeemPoints: 100, // ₦1,000
  maxRedeemPercent: 5,
  maxRedeemNaira: 10_000,
  signupBonus: 50, // ₦500
  referralEnabled: true,
  referrerReward: 500, // ₦5,000 when the friend's first order is delivered
  friendReward: 300, // ₦3,000 welcome points for the friend
  referralMinOrder: 50_000,
  reviewPoints: 10,
  photoReviewPoints: 40,
  reviewsNeedApproval: true,
  priceDropAlerts: true,
};

const KEY = "loyalty";

export async function getLoyaltySettings(): Promise<LoyaltySettings> {
  const row = await db.setting.findUnique({ where: { key: KEY } });
  if (!row) return LOYALTY_DEFAULTS;
  try {
    return loyaltySettingsSchema.parse({ ...LOYALTY_DEFAULTS, ...JSON.parse(row.value) });
  } catch {
    return LOYALTY_DEFAULTS;
  }
}

export async function saveLoyaltySettings(input: unknown) {
  const value = loyaltySettingsSchema.parse({ ...(await getLoyaltySettings()), ...(input as object) });
  await db.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: JSON.stringify(value) }, update: { value: JSON.stringify(value) } });
  return value;
}

/** What shoppers and apps may see about the programme. */
export function publicLoyalty(s: LoyaltySettings) {
  return {
    enabled: s.enabled,
    earnPointsPer1000: s.earnPointsPer1000,
    maxEarnPerOrder: s.maxEarnPerOrder,
    pointValueNaira: s.pointValueNaira,
    minRedeemPoints: s.minRedeemPoints,
    maxRedeemPercent: s.maxRedeemPercent,
    maxRedeemNaira: s.maxRedeemNaira,
    signupBonus: s.signupBonus,
    referral: { enabled: s.enabled && s.referralEnabled, referrerReward: s.referrerReward, friendReward: s.friendReward, minOrder: s.referralMinOrder },
    reviews: { reviewPoints: s.reviewPoints, photoReviewPoints: s.photoReviewPoints },
  };
}

export const pointsFor = (amountNaira: number, s: LoyaltySettings) => {
  if (!s.enabled) return 0;
  const pts = Math.max(0, Math.floor((amountNaira / 1000) * s.earnPointsPer1000));
  return s.maxEarnPerOrder ? Math.min(pts, s.maxEarnPerOrder) : pts;
};

// ── Accounts ──

function makeCode(firstName: string) {
  const base = firstName.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6) || "KTH";
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const tail = [...randomBytes(4)].map((b) => alphabet[b % alphabet.length]).join("");
  return `${base}${tail}`;
}

export async function ensureLoyaltyAccount(userId: string) {
  const existing = await db.loyaltyAccount.findUnique({ where: { userId } });
  if (existing) return existing;
  const user = await db.user.findUnique({ where: { id: userId }, select: { firstName: true } });
  for (let i = 0; i < 6; i++) {
    try {
      return await db.loyaltyAccount.create({ data: { userId, referralCode: makeCode(user?.firstName ?? "") } });
    } catch (e) {
      const again = await db.loyaltyAccount.findUnique({ where: { userId } });
      if (again) return again; // created by a parallel request
      if (i === 5) throw e;
    }
  }
  throw new Error("Could not create rewards account");
}

type Tx = Prisma.TransactionClient;
type Ref = { orderId?: string | null; reviewId?: string | null };

/** Adds (or with a negative number removes) points and records why. Account must exist. */
export async function addPoints(tx: Tx, userId: string, points: number, type: string, note: string, ref: Ref = {}) {
  if (!points) return;
  await tx.pointsTransaction.create({ data: { userId, points, type, note, orderId: ref.orderId ?? null, reviewId: ref.reviewId ?? null } });
  await tx.loyaltyAccount.update({
    where: { userId },
    data: { balance: { increment: points }, ...(points > 0 && type !== "REDEEM_REFUND" ? { lifetimeEarned: { increment: points } } : {}) },
  });
}

async function notify(tx: Tx, userId: string, type: string, title: string, body?: string, href?: string) {
  const n = await tx.notification.create({ data: { userId, type, title, body, href } });
  pushNotificationRow(n.id); // also to their phone, if they turned notifications on
}

export async function findReferrer(code?: string | null) {
  const c = code?.trim().toUpperCase();
  if (!c || c.length < 4 || c.length > 20) return null;
  return db.loyaltyAccount.findUnique({ where: { referralCode: c }, select: { userId: true, user: { select: { firstName: true, isActive: true } } } });
}

/** New customer: create their wallet, give the welcome bonus, and link the friend who invited them. */
export async function onCustomerRegistered(userId: string, referralCode?: string | null) {
  const s = await getLoyaltySettings();
  await ensureLoyaltyAccount(userId);
  if (!s.enabled) return { signupBonus: 0, friendReward: 0, referred: false };
  const referrer = s.referralEnabled ? await findReferrer(referralCode) : null;
  const validReferrer = referrer && referrer.userId !== userId && referrer.user.isActive ? referrer : null;
  await db.$transaction(async (tx) => {
    if (s.signupBonus) await addPoints(tx, userId, s.signupBonus, "SIGNUP", "Welcome bonus for joining King's Tech Haven");
    if (validReferrer) {
      await tx.referral.create({ data: { referrerId: validReferrer.userId, referredId: userId } });
      if (s.friendReward) await addPoints(tx, userId, s.friendReward, "REFERRAL_WELCOME", `Welcome gift from ${validReferrer.user.firstName}'s invite`);
      await notify(tx, validReferrer.userId, "REFERRAL", "A friend joined with your link 🎉", `You'll get ${s.referrerReward} King Points when their first order is delivered.`, "/account/rewards");
    }
  });
  return { signupBonus: s.signupBonus, friendReward: validReferrer ? s.friendReward : 0, referred: !!validReferrer };
}

// ── Checkout ──

/**
 * How many points this customer may spend on this basket.
 * `afterCoupon` = subtotal minus promo discount. `floorTotal` = sum of the private floor prices.
 */
export function redemptionLimit(balance: number, afterCoupon: number, floorTotal: number, s: LoyaltySettings) {
  if (!s.enabled || balance < s.minRedeemPoints || afterCoupon <= 0) return { maxPoints: 0, maxNaira: 0 };
  const byPercent = Math.floor((afterCoupon * s.maxRedeemPercent) / 100);
  const byFloor = floorTotal > 0 ? Math.max(0, afterCoupon - floorTotal) : byPercent;
  // maxRedeemNaira of 0 means "no fixed cap" (the percentage and floor limits still apply).
  const capNaira = Math.min(byPercent, s.maxRedeemNaira || byPercent, byFloor, balance * s.pointValueNaira);
  const maxPoints = Math.max(0, Math.floor(capNaira / s.pointValueNaira));
  return { maxPoints, maxNaira: maxPoints * s.pointValueNaira };
}

/** Spends points inside the order transaction. Fails safely if the balance changed meanwhile. */
export async function redeemForOrder(tx: Tx, userId: string, points: number, orderId: string, orderNumber: string) {
  if (points <= 0) return;
  const res = await tx.loyaltyAccount.updateMany({ where: { userId, balance: { gte: points } }, data: { balance: { decrement: points } } });
  if (res.count === 0) throw new ApiError(409, "Your King Points balance changed. Please review your order and try again.");
  await tx.pointsTransaction.create({ data: { userId, points: -points, type: "REDEEM", note: `Used on order ${orderNumber}`, orderId } });
}

// ── After the order ──

/** Credits order points (and the referral reward) once an order is delivered. Safe to call repeatedly. */
export async function settleOrderRewards(orderId: string) {
  const s = await getLoyaltySettings();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order?.userId || order.rewardsSettledAt || order.status !== "DELIVERED") return;
  const userId = order.userId;
  await ensureLoyaltyAccount(userId);
  const earned = pointsFor(order.subtotal - order.discount - order.pointsDiscount, s);

  await db.$transaction(async (tx) => {
    const claim = await tx.order.updateMany({ where: { id: orderId, rewardsSettledAt: null }, data: { rewardsSettledAt: new Date(), pointsEarned: earned } });
    if (claim.count === 0) return;
    if (earned) {
      await addPoints(tx, userId, earned, "ORDER", `Order ${order.orderNumber} delivered`, { orderId });
      await notify(tx, userId, "POINTS", `You earned ${earned} King Points`, `Thanks for order ${order.orderNumber}. Use them on your next purchase.`, "/account/rewards");
    }
    // Referral: reward the friend who invited this customer, on their first qualifying delivered order.
    const ref = await tx.referral.findUnique({ where: { referredId: userId } });
    if (ref && ref.status === "PENDING" && s.enabled && s.referralEnabled && order.subtotal >= s.referralMinOrder) {
      const done = await tx.referral.updateMany({ where: { id: ref.id, status: "PENDING" }, data: { status: "REWARDED", orderId, rewardPoints: s.referrerReward, rewardedAt: new Date() } });
      if (done.count && s.referrerReward) {
        await tx.loyaltyAccount.upsert({ where: { userId: ref.referrerId }, create: { userId: ref.referrerId, referralCode: makeCode("") }, update: {} });
        const friend = await tx.user.findUnique({ where: { id: userId }, select: { firstName: true } });
        await addPoints(tx, ref.referrerId, s.referrerReward, "REFERRAL", `${friend?.firstName ?? "Your friend"} made their first purchase`, { orderId });
        await notify(tx, ref.referrerId, "REFERRAL", `You earned ${s.referrerReward} King Points 🎉`, `${friend?.firstName ?? "Your friend"} made their first purchase with your invite.`, "/account/rewards");
      }
    }
  });
}

/** Cancelled or refunded order: give back spent points and take back earned points. Safe to call repeatedly. */
export async function reverseOrderRewards(orderId: string, reason: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order?.userId) return;
  const userId = order.userId;
  await db.$transaction(async (tx) => {
    const done = await tx.pointsTransaction.findMany({ where: { orderId, userId, type: { in: ["REDEEM_REFUND", "REVERSAL"] } }, select: { type: true } });
    if (order.pointsRedeemed > 0 && !done.some((d) => d.type === "REDEEM_REFUND"))
      await addPoints(tx, userId, order.pointsRedeemed, "REDEEM_REFUND", `Points returned: order ${order.orderNumber} ${reason}`, { orderId });
    if (order.rewardsSettledAt && order.pointsEarned > 0 && !done.some((d) => d.type === "REVERSAL"))
      await addPoints(tx, userId, -order.pointsEarned, "REVERSAL", `Points removed: order ${order.orderNumber} ${reason}`, { orderId });
    // A cancelled first order no longer counts for an unpaid referral.
  });
}

/** Called when staff approve a review: verified buyers earn points (more with photos). Once per review. */
export async function awardReviewPoints(reviewId: string) {
  const s = await getLoyaltySettings();
  const r = await db.review.findUnique({ where: { id: reviewId }, include: { product: { select: { name: true, slug: true } } } });
  if (!s.enabled || !r?.userId || !r.isVerifiedBuyer || r.pointsAwarded > 0 || r.status !== "APPROVED") return 0;
  const hasPhotos = parseImages(r.images).length > 0;
  const points = s.reviewPoints + (hasPhotos ? s.photoReviewPoints : 0);
  if (!points) return 0;
  await ensureLoyaltyAccount(r.userId);
  const userId = r.userId;
  await db.$transaction(async (tx) => {
    const claim = await tx.review.updateMany({ where: { id: reviewId, pointsAwarded: 0 }, data: { pointsAwarded: points } });
    if (!claim.count) return;
    await addPoints(tx, userId, points, "REVIEW", `${hasPhotos ? "Photo review" : "Review"} of ${r.product.name}`, { reviewId });
    await notify(tx, userId, "POINTS", `Your review is live: +${points} King Points`, `Thanks for reviewing ${r.product.name}.`, `/product/${r.product.slug}#reviews`);
  });
  return points;
}

export function parseImages(json: string | null | undefined): string[] {
  try {
    const v = JSON.parse(json ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 3) : [];
  } catch {
    return [];
  }
}

/** Wallet summary for the account page and the mobile app. */
export async function getRewardsSummary(userId: string, siteUrl: string) {
  const [s, acct] = await Promise.all([getLoyaltySettings(), ensureLoyaltyAccount(userId)]);
  const [history, referrals] = await Promise.all([
    db.pointsTransaction.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, points: true, type: true, note: true, createdAt: true } }),
    db.referral.findMany({ where: { referrerId: userId }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, status: true, rewardPoints: true, createdAt: true, referred: { select: { firstName: true, lastName: true } } } }),
  ]);
  return {
    programme: publicLoyalty(s),
    balance: acct.balance,
    balanceNaira: acct.balance * s.pointValueNaira,
    lifetimeEarned: acct.lifetimeEarned,
    canRedeem: s.enabled && acct.balance >= s.minRedeemPoints,
    referralCode: acct.referralCode,
    referralLink: `${siteUrl.replace(/\/$/, "")}/r/${acct.referralCode}`,
    referrals: referrals.map((r) => ({ id: r.id, name: `${r.referred.firstName} ${r.referred.lastName.charAt(0)}.`, status: r.status, rewardPoints: r.rewardPoints, createdAt: r.createdAt })),
    history,
  };
}

/** Manual points change by staff (goodwill, in-store purchase…). Negative removes, never below zero. */
export async function adjustPoints(userId: string, points: number, note: string, by: string) {
  const acct = await ensureLoyaltyAccount(userId);
  if (points < 0 && acct.balance + points < 0) throw new ApiError(400, `They only have ${acct.balance} points.`);
  await db.$transaction(async (tx) => {
    await addPoints(tx, userId, points, "ADJUST", `${note} (by ${by})`);
    await notify(tx, userId, "POINTS", points > 0 ? `You received ${points} King Points` : `${-points} King Points were removed`, note, "/account/rewards");
  });
  return db.loyaltyAccount.findUnique({ where: { userId } });
}
