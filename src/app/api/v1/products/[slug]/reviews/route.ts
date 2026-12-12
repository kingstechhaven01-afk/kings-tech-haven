import { db } from "@/lib/db";
import { ApiError, body, ok, rateLimit, route } from "@/lib/api";
import { reviewSchema } from "@/lib/validation";
import { createReview, publicReview } from "@/lib/services/reviews";

/** Approved reviews for a product (newest first). ?photos=1 returns only reviews with photos. */
export const GET = route<{ slug: string }>(async (req, { params }) => {
  const sp = new URL(req.url).searchParams;
  const product = await db.product.findUnique({ where: { slug: params.slug }, select: { id: true, ratingAvg: true, ratingCount: true } });
  if (!product) throw new ApiError(404, "Product not found");
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const where = { productId: product.id, isVisible: true, ...(sp.get("photos") === "1" ? { NOT: { images: "[]" } } : {}) };
  const [rows, total] = await Promise.all([
    db.review.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 20, take: 20 }),
    db.review.count({ where }),
  ]);
  return ok({ ratingAvg: product.ratingAvg, ratingCount: product.ratingCount, total, page, items: rows.map(publicReview) });
});

/** Write a review (signed-in customers). Photos are uploaded first via POST /api/v1/uploads/review-photos. */
export const POST = route<{ slug: string }>(
  async (req, { params, user }) => {
    rateLimit(`review:${user!.id}`, 5, 60 * 60_000);
    const input = await body(req, reviewSchema);
    const review = await createReview({ productSlug: params.slug, userId: user!.id, name: `${user!.firstName} ${user!.lastName.charAt(0)}.`, ...input });
    return ok({ ...publicReview({ ...review, images: JSON.stringify(review.images) }), status: review.status }, 201);
  },
  { auth: "user" },
);
