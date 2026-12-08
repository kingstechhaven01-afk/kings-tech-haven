import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { ProductTable } from "./ProductTable";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; category?: string }> }) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        ...(sp.status ? { status: sp.status } : {}),
        ...(sp.category ? { categoryId: sp.category } : {}),
        ...(sp.q ? { OR: [{ name: { contains: sp.q } }, { sku: { contains: sp.q } }] } : {}),
      },
      include: { category: true, brand: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <AdminTitle title="Products" subtitle={`${products.length} product(s)`} action={<Link href="/admin/products/new" className="btn-primary"><Plus size={16} /> Add product</Link>} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search name or SKU" className="input h-10 max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="input h-10 w-auto"><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></select>
        <select name="category" defaultValue={sp.category ?? ""} className="input h-10 w-auto"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn-dark h-10">Filter</button>
      </form>
      <ProductTable products={products.map((p) => ({ id: p.id, name: p.name, sku: p.sku, price: p.price, stock: p.stock, status: p.status, category: p.category.name, brand: p.brand?.name ?? "", image: p.images[0]?.url ?? null, lowStockAlert: p.lowStockAlert }))} />
    </>
  );
}
