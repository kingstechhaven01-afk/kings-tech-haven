import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";
import { PriceGuide } from "@/components/admin/PriceGuide";
import { parseSpecs } from "@/lib/format";

export const metadata = { title: "Edit product" };
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories, brands] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <AdminTitle title={p.name} subtitle={`SKU ${p.sku}`} action={<Link href={`/product/${p.slug}`} target="_blank" className="btn-outline btn-sm"><ExternalLink size={14} /> View in store</Link>} />
      <PriceGuide productId={p.id} price={p.price} />
      <ProductForm
        categories={categories}
        brands={brands}
        initial={{
          id: p.id, name: p.name, slug: p.slug, sku: p.sku, shortDescription: s(p.shortDescription), description: s(p.description), price: s(p.price), compareAtPrice: s(p.compareAtPrice),
          stock: s(p.stock), lowStockAlert: s(p.lowStockAlert), status: p.status, condition: p.condition, categoryId: p.categoryId, brandId: s(p.brandId), processor: s(p.processor),
          ramGb: s(p.ramGb), storageGb: s(p.storageGb), screenInches: s(p.screenInches), gpu: s(p.gpu), os: s(p.os), color: s(p.color), specs: Object.entries(parseSpecs(p.specs)),
          warrantyMonths: s(p.warrantyMonths), warrantyNote: s(p.warrantyNote), isFeatured: p.isFeatured, isBestSeller: p.isBestSeller, isNewArrival: p.isNewArrival,
          images: p.images.map((i) => ({ url: i.url, alt: s(i.alt) })),
        }}
      />
    </>
  );
}
