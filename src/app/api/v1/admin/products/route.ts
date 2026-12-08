import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { productSchema } from "@/lib/validation";
import { saveProduct } from "@/lib/services/admin";

export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim();
  const status = sp.get("status") || undefined;
  const products = await db.product.findMany({
    where: { ...(status ? { status } : {}), ...(q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }] } : {}) },
    include: { category: true, brand: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });
  return ok(products);
}, { auth: "staff" });

export const POST = route(async (req) => ok(await saveProduct(await body(req, productSchema)), 201), { auth: "staff" });
