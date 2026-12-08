import { ok, route } from "@/lib/api";
import { getFacets, listProducts, parseProductQuery } from "@/lib/services/catalog";

/** GET /api/v1/products?category=laptops&brand=apple,hp&ram=16&min=100000&max=900000&sort=price-asc&page=1&facets=1 */
export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = parseProductQuery(sp);
  const [result, facets] = await Promise.all([listProducts(q), sp.get("facets") === "1" ? getFacets(q) : null]);
  return ok({ ...result, facets });
});
