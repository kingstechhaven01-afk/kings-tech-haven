import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";

export const GET = route(async (_req, { user }) => {
  if (!user) return ok([]);
  const ids = await db.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  return ok(ids.map((i) => i.productId));
});
