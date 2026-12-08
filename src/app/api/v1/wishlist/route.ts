import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { productCardSelect } from "@/lib/services/catalog";

export const GET = route(
  async (_req, { user }) => {
    const rows = await db.wishlistItem.findMany({ where: { userId: user!.id }, orderBy: { createdAt: "desc" }, select: { product: { select: productCardSelect } } });
    return ok(rows.map((r) => r.product));
  },
  { auth: "user" },
);

/** Toggle or set a wishlist item. */
export const POST = route(
  async (req, { user }) => {
    const { productId, saved } = await body(req, z.object({ productId: z.string(), saved: z.boolean().optional() }));
    const key = { userId_productId: { userId: user!.id, productId } };
    const exists = await db.wishlistItem.findUnique({ where: key });
    const want = saved ?? !exists;
    if (want && !exists) await db.wishlistItem.create({ data: { userId: user!.id, productId } });
    if (!want && exists) await db.wishlistItem.delete({ where: key });
    const ids = await db.wishlistItem.findMany({ where: { userId: user!.id }, select: { productId: true } });
    return ok({ saved: want, productIds: ids.map((i) => i.productId) });
  },
  { auth: "user" },
);
