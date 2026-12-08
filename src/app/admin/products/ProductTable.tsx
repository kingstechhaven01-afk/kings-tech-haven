"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import { th, td } from "@/components/admin/ui";
import { useStore } from "@/components/store/StoreProvider";

type Row = { id: string; name: string; sku: string; price: number; stock: number; status: string; category: string; brand: string; image: string | null; lowStockAlert: number };

function QuickEdit({ row }: { row: Row }) {
  const [price, setPrice] = useState(String(row.price));
  const [stock, setStock] = useState(String(row.stock));
  const [saved, setSaved] = useState(false);
  const { toast } = useStore();
  const dirty = price !== String(row.price) || stock !== String(row.stock);
  return (
    <form className="flex items-center gap-1.5" onSubmit={async (e) => {
      e.preventDefault();
      try {
        await api(`/admin/products/${row.id}`, { method: "PATCH", json: { price: Number(price), stock: Number(stock) } });
        row.price = Number(price); row.stock = Number(stock);
        setSaved(true); setTimeout(() => setSaved(false), 1500);
      } catch (err) { toast({ title: "Couldn't save", body: (err as Error).message, tone: "error" }); }
    }}>
      <label className="sr-only" htmlFor={`p-${row.id}`}>Price</label>
      <input id={`p-${row.id}`} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} className="input h-9 w-28 px-2 text-xs" />
      <label className="sr-only" htmlFor={`s-${row.id}`}>Stock</label>
      <input id={`s-${row.id}`} inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))} className={`input h-9 w-16 px-2 text-xs ${Number(stock) <= row.lowStockAlert ? "border-amber-300 bg-amber-50" : ""}`} />
      <button disabled={!dirty} aria-label="Save price and stock" className={`grid size-9 place-items-center rounded-lg ${saved ? "bg-emerald-500 text-white" : dirty ? "bg-blue text-white" : "bg-cloud text-muted"}`}><Check size={15} /></button>
    </form>
  );
}

export function ProductTable({ products }: { products: Row[] }) {
  const router = useRouter();
  const { toast } = useStore();
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[860px] text-sm">
        <thead><tr className="border-b border-line"><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Status</th><th className={th}>Price (₦) · Stock</th><th className={th}></th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b border-line last:border-0 hover:bg-cloud/40">
              <td className={td}>
                <div className="flex items-center gap-3">
                  <span className="relative size-11 shrink-0 rounded-lg bg-cloud">{p.image && <Image src={p.image} alt="" fill sizes="44px" className="object-contain p-1" />}</span>
                  <span className="min-w-0"><Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold text-navy hover:text-blue">{p.name}</Link><span className="text-xs text-muted">{p.sku} · {formatNaira(p.price)}</span></span>
                </div>
              </td>
              <td className={td}><span className="text-xs">{p.category}<br /><span className="text-muted">{p.brand}</span></span></td>
              <td className={td}><span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : p.status === "DRAFT" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>{p.status}</span></td>
              <td className={td}><QuickEdit row={p} /></td>
              <td className={`${td} text-right`}>
                <div className="flex justify-end gap-1">
                  <Link href={`/admin/products/${p.id}`} aria-label="Edit" className="grid size-9 place-items-center rounded-lg hover:bg-cloud"><Pencil size={15} /></Link>
                  <button aria-label="Delete" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-danger" onClick={async () => {
                    if (!confirm(`Remove "${p.name}"? Products with past orders are archived instead of deleted.`)) return;
                    const r = await api<{ archived?: boolean }>(`/admin/products/${p.id}`, { method: "DELETE" });
                    toast({ title: r.archived ? "Product archived (it has past orders)" : "Product deleted", tone: "success" });
                    router.refresh();
                  }}><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
          {!products.length && <tr><td colSpan={5} className="p-10 text-center text-muted">No products found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
