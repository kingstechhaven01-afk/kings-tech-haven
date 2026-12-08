import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { BrandsManager } from "./BrandsManager";

export const metadata = { title: "Brands" };

export default async function Brands() {
  const brands = await db.brand.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return (<><AdminTitle title="Brands" /><BrandsManager rows={brands.map((b) => ({ id: b.id, name: b.name, slug: b.slug, logo: b.logo ?? "", count: b._count.products }))} /></>);
}
