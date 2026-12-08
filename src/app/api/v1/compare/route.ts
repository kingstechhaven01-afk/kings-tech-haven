import { ok, route } from "@/lib/api";
import { getProductsBySlugs } from "@/lib/services/catalog";
import { parseSpecs } from "@/lib/format";

export const GET = route(async (req) => {
  const slugs = (new URL(req.url).searchParams.get("items") ?? "").split(",").filter(Boolean);
  const rows = await getProductsBySlugs(slugs);
  return ok(rows.map((r) => ({ ...r, specs: parseSpecs(r.specs) })));
});
