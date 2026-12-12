import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { productCardSelect } from "@/lib/services/catalog";

/** Saved products, with the price when saved so apps can show "price dropped" badges. */
export const GET = route(
  async (_req, { user }) => {
    const rows = await db.wishlistItem.findMany({ where: { userId: user!.id }, orderBy: { createdAt: "desc" }, select: { priceWhenSaved: true, createdAt: true, product: { select: productCardSelect } } });
    return ok(
      rows.map((r) => ({
        ...r.product,
        savedAt: r.createdAt,
        priceWhenSaved: r.priceWhenSaved,
        priceDrop: r.priceWhenSaved && r.priceWhenSaved > r.product.price ? r.priceWhenSaved - r.product.price : 0,
      })),
    );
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
    if (want && !exists) {
      const p = await db.product.findUnique({ where: { id: productId }, select: { price: true } });
      if (p) await db.wishlistItem.create({ data: { userId: user!.id, productId, priceWhenSaved: p.price } });
    }
    if (!want && exists) await db.wishlistItem.delete({ where: key });
    const ids = await db.wishlistItem.findMany({ where: { userId: user!.id }, select: { productId: true } });
    return ok({ saved: want, productIds: ids.map((i) => i.productId) });
  },
  { auth: "user" },
);
