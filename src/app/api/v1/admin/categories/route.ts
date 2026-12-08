import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/services/admin";

export const GET = route(async () => ok(await db.category.findMany({ orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }], include: { _count: { select: { products: true } } } })), { auth: "staff" });

export const POST = route(async (req) => {
  const input = await body(req, categorySchema);
  return ok(await db.category.create({ data: { ...input, slug: await uniqueSlug(input.slug || input.name, "category") } }), 201);
}, { auth: "staff" });
