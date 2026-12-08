import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { cartItemsSchema } from "@/lib/validation";
import { quote } from "@/lib/services/pricing";

async function cartFor(userId: string) {
  const items = await db.cartItem.findMany({ where: { userId }, orderBy: { updatedAt: "asc" } });
  return quote({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) });
}

/** Server cart for signed-in customers, shared between website and mobile app. */
export const GET = route(async (_req, { user }) => ok(await cartFor(user!.id)), { auth: "user" });

/** Replace the whole cart (used after merging a guest cart on sign-in). */
export const PUT = route(
  async (req, { user }) => {
    const { items } = await body(req, z.object({ items: cartItemsSchema }));
    await db.$transaction([
      db.cartItem.deleteMany({ where: { userId: user!.id } }),
      ...items.map((i) => db.cartItem.create({ data: { userId: user!.id, productId: i.productId, quantity: i.quantity } })),
    ]);
    return ok(await cartFor(user!.id));
  },
  { auth: "user" },
);

/** Add or set quantity for one product. quantity 0 removes it. */
export const POST = route(
  async (req, { user }) => {
    const { productId, quantity, mode } = await body(
      req,
      z.object({ productId: z.string(), quantity: z.number().int().min(0).max(20), mode: z.enum(["add", "set"]).default("add") }),
    );
    if (quantity === 0) await db.cartItem.deleteMany({ where: { userId: user!.id, productId } });
    else {
      const existing = await db.cartItem.findUnique({ where: { userId_productId: { userId: user!.id, productId } } });
      const q = Math.min(20, mode === "add" ? (existing?.quantity ?? 0) + quantity : quantity);
      await db.cartItem.upsert({ where: { userId_productId: { userId: user!.id, productId } }, create: { userId: user!.id, productId, quantity: q }, update: { quantity: q } });
    }
    return ok(await cartFor(user!.id));
  },
  { auth: "user" },
);

export const DELETE = route(
  async (_req, { user }) => {
    await db.cartItem.deleteMany({ where: { userId: user!.id } });
    return ok(await cartFor(user!.id));
  },
  { auth: "user" },
);
