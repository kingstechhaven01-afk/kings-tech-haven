import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { brandSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";

export const PUT = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, brandSchema);
  return ok(await db.brand.update({ where: { id: params.id }, data: { ...input, slug: slugify(input.name) } }));
}, { auth: "staff" });

export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  const count = await db.product.count({ where: { brandId: params.id } });
  if (count) throw new ApiError(409, `${count} product(s) use this brand. Change them first.`);
  await db.brand.delete({ where: { id: params.id } });
  return ok(null);
}, { auth: "staff" });
