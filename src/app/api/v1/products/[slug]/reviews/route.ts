import { db } from "@/lib/db";
import { ApiError, body, ok, rateLimit, route } from "@/lib/api";
import { reviewSchema } from "@/lib/validation";

export const POST = route<{ slug: string }>(
  async (req, { params, user }) => {
    rateLimit(`review:${user!.id}`, 5, 60 * 60_000);
    const input = await body(req, reviewSchema);
    const product = await db.product.findUnique({ where: { slug: params.slug } });
    if (!product) throw new ApiError(404, "Product not found");
    const review = await db.review.create({
      data: { productId: product.id, userId: user!.id, name: `${user!.firstName} ${user!.lastName.charAt(0)}.`, ...input },
    });
    const agg = await db.review.aggregate({ where: { productId: product.id, isVisible: true }, _avg: { rating: true }, _count: true });
    // Keep sample/imported rating counts and blend in real reviews.
    const count = Math.max(product.ratingCount + 1, agg._count);
    const avg = (product.ratingAvg * product.ratingCount + input.rating) / (product.ratingCount + 1);
    await db.product.update({ where: { id: product.id }, data: { ratingAvg: Math.round(avg * 10) / 10, ratingCount: count } });
    return ok(review, 201);
  },
  { auth: "user" },
);
