import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { brandSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";

export const GET = route(async () => ok(await db.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } })), { auth: "staff" });

export const POST = route(async (req) => {
  const input = await body(req, brandSchema);
  if (await db.brand.findFirst({ where: { OR: [{ name: input.name }, { slug: slugify(input.name) }] } })) throw new ApiError(409, "That brand already exists.");
  return ok(await db.brand.create({ data: { ...input, slug: slugify(input.name) } }), 201);
}, { auth: "staff" });
