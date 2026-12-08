import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { productSchema } from "@/lib/validation";
import { saveProduct } from "@/lib/services/admin";

export const GET = route<{ id: string }>(async (_req, { params }) => {
  const p = await db.product.findUnique({ where: { id: params.id }, include: { images: { orderBy: { sortOrder: "asc" } } } });
  if (!p) throw new ApiError(404, "Product not found");
  return ok(p);
}, { auth: "staff" });

export const PUT = route<{ id: string }>(async (req, { params }) => ok(await saveProduct(await body(req, productSchema), params.id)), { auth: "staff" });

/** Quick edits from the product list: price, stock or status only. */
export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const data = await body(req, z.object({ price: z.number().int().min(0).optional(), stock: z.number().int().min(0).optional(), status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).optional() }));
  return ok(await db.product.update({ where: { id: params.id }, data }));
}, { auth: "staff" });

/** Products that were ordered are archived (to keep order history); others are deleted. */
export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  const used = await db.orderItem.count({ where: { productId: params.id } });
  if (used) {
    await db.product.update({ where: { id: params.id }, data: { status: "ARCHIVED" } });
    return ok({ archived: true });
  }
  await db.product.delete({ where: { id: params.id } });
  return ok({ deleted: true });
}, { auth: "staff" });
