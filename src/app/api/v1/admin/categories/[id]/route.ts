import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/services/admin";

export const PUT = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, categorySchema);
  if (input.parentId === params.id) throw new ApiError(400, "A category cannot be its own parent.");
  return ok(await db.category.update({ where: { id: params.id }, data: { ...input, slug: await uniqueSlug(input.slug || input.name, "category", params.id) } }));
}, { auth: "staff" });

export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  const count = await db.product.count({ where: { categoryId: params.id } });
  if (count) throw new ApiError(409, `This category still has ${count} product(s). Move them to another category first.`);
  const kids = await db.category.count({ where: { parentId: params.id } });
  if (kids) throw new ApiError(409, "Remove or move the sub-categories first.");
  await db.category.delete({ where: { id: params.id } });
  return ok(null);
}, { auth: "staff" });
