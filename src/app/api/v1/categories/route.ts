import { ok, route } from "@/lib/api";
import { getCategories } from "@/lib/services/catalog";
import { db } from "@/lib/db";

export const GET = route(async () => {
  const [categories, brands] = await Promise.all([getCategories(), db.brand.findMany({ orderBy: { name: "asc" } })]);
  return ok({ categories, brands });
});
