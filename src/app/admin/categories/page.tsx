import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { CategoriesManager } from "./CategoriesManager";

export const metadata = { title: "Categories" };

export default async function Categories() {
  const cats = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }], include: { _count: { select: { products: true } }, parent: { select: { name: true } } } });
  return (
    <>
      <AdminTitle title="Categories" subtitle="Organise your catalogue. Sub-categories appear under their parent in the menu." />
      <CategoriesManager rows={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", image: c.image ?? "", parentId: c.parentId ?? "", sortOrder: c.sortOrder, isActive: c.isActive, count: c._count.products, parentName: c.parent?.name ?? "" }))} />
    </>
  );
}
