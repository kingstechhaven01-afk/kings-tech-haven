import { ApiError, ok, route } from "@/lib/api";
import { getProductBySlug, getRelatedProducts } from "@/lib/services/catalog";
import { parseSpecs } from "@/lib/format";

export const GET = route<{ slug: string }>(async (_req, { params }) => {
  const p = await getProductBySlug(params.slug);
  if (!p) throw new ApiError(404, "Product not found");
  const related = await getRelatedProducts(p);
  return ok({ ...p, specs: parseSpecs(p.specs), related });
});
