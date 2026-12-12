import { db } from "../db";
import { ApiError } from "../api";
import { awardReviewPoints, getLoyaltySettings, parseImages } from "./loyalty";

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/** Adds (+1) or removes (−1) one rating from the product's average. Keeps imported/sample ratings. */
async function applyRating(productId: string, rating: number, dir: 1 | -1) {
  const p = await db.product.findUnique({ where: { id: productId }, select: { ratingAvg: true, ratingCount: true } });
  if (!p) return;
  const count = Math.max(0, p.ratingCount + dir);
  const avg = count === 0 ? 0 : (p.ratingAvg * p.ratingCount + dir * rating) / count;
  await db.product.update({ where: { id: productId }, data: { ratingCount: count, ratingAvg: Math.max(0, Math.min(5, Math.round(avg * 10) / 10)) } });
}

export async function hasBought(userId: string, productId: string) {
  const n = await db.orderItem.count({ where: { productId, order: { userId, status: { not: "CANCELLED" }, OR: [{ paymentStatus: "PAID" }, { status: "DELIVERED" }] } } });
  return n > 0;
}

export async function createReview(input: { productSlug: string; userId: string; name: string; rating: number; title?: string; body: string; images?: string[] }) {
  const product = await db.product.findUnique({ where: { slug: input.productSlug }, select: { id: true } });
  if (!product) throw new ApiError(404, "Product not found");
  const s = await getLoyaltySettings();
  const already = await db.review.count({ where: { productId: product.id, userId: input.userId, status: { not: "REJECTED" } } });
  if (already) throw new ApiError(409, "You've already reviewed this product. Thank you!");
  const verified = await hasBought(input.userId, product.id);
  const images = (input.images ?? []).slice(0, 3);
  // Photo reviews always wait for approval; text reviews too when the store asks for it.
  const status: ReviewStatus = s.reviewsNeedApproval || images.length ? "PENDING" : "APPROVED";
  const review = await db.review.create({
    data: {
      productId: product.id,
      userId: input.userId,
      name: input.name,
      rating: input.rating,
      title: input.title,
      body: input.body,
      images: JSON.stringify(images),
      isVerifiedBuyer: verified,
      status,
      isVisible: status === "APPROVED",
      moderatedAt: status === "APPROVED" ? new Date() : null,
    },
  });
  if (status === "APPROVED") {
    await applyRating(product.id, input.rating, 1);
    await awardReviewPoints(review.id);
  }
  return { ...review, images };
}

/** Staff decision on a review. Ratings and King Points follow the decision automatically. */
export async function moderateReview(id: string, patch: { status?: ReviewStatus; adminReply?: string | null }) {
  const r = await db.review.findUnique({ where: { id } });
  if (!r) throw new ApiError(404, "Review not found");
  const wasLive = r.isVisible;
  const status = patch.status ?? (r.isVisible ? "APPROVED" : r.status === "APPROVED" ? "REJECTED" : r.status);
  const live = status === "APPROVED";
  const updated = await db.review.update({
    where: { id },
    data: {
      status,
      isVisible: live,
      moderatedAt: patch.status ? new Date() : r.moderatedAt,
      ...(patch.adminReply !== undefined ? { adminReply: patch.adminReply?.trim() || null } : {}),
    },
  });
  if (live && !wasLive) {
    await applyRating(r.productId, r.rating, 1);
    await awardReviewPoints(id);
  }
  if (!live && wasLive) await applyRating(r.productId, r.rating, -1);
  return updated;
}

export async function deleteReview(id: string) {
  const r = await db.review.findUnique({ where: { id } });
  if (!r) throw new ApiError(404, "Review not found");
  if (r.isVisible) await applyRating(r.productId, r.rating, -1);
  await db.review.delete({ where: { id } });
  // Photos stored in the database are removed with the review (Cloudinary copies stay in your Cloudinary library).
  const ids = parseImages(r.images).map((u) => u.match(/^\/api\/v1\/images\/([a-z0-9]+)$/i)?.[1]).filter((x): x is string => !!x);
  if (ids.length) await db.storedImage.deleteMany({ where: { id: { in: ids }, kind: "REVIEW" } });
}

/** Shape sent to the website and apps. */
export function publicReview(r: { id: string; name: string; rating: number; title: string | null; body: string; images: string; isVerifiedBuyer: boolean; adminReply: string | null; createdAt: Date }) {
  return { id: r.id, name: r.name, rating: r.rating, title: r.title, body: r.body, images: parseImages(r.images), isVerifiedBuyer: r.isVerifiedBuyer, adminReply: r.adminReply, createdAt: r.createdAt };
}
