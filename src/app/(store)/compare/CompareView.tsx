"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GitCompareArrows, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { api } from "@/lib/client";
import { formatNaira, formatStorage } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/constants";
import { Stars } from "@/components/ui/Stars";
import { EmptyState } from "@/components/ui/EmptyState";

type Row = {
  id: string; slug: string; name: string; price: number; compareAtPrice: number | null; stock: number; condition: string; processor: string | null; ramGb: number | null; storageGb: number | null;
  screenInches: number | null; gpu: string | null; os: string | null; color: string | null; warrantyMonths: number; ratingAvg: number; ratingCount: number;
  brand: { name: string } | null; category: { name: string }; images: { url: string }[]; specs: Record<string, string>;
};

export function CompareView() {
  const { compare, toggleCompare, addToCart, ready } = useStore();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [diffOnly, setDiffOnly] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!compare.length) return setRows([]);
    api<Row[]>(`/compare?items=${compare.join(",")}`).then(setRows).catch(() => setRows([]));
  }, [compare, ready]);

  if (rows === null) return <div className="container-x py-16 text-center text-muted">Loading…</div>;
  if (!rows.length) return <div className="container-x py-12"><EmptyState icon={<GitCompareArrows size={28} />} title="Nothing to compare yet" body="Tap the compare icon on products to see their specs side by side." cta={{ href: "/category/laptops", label: "Browse laptops" }} /></div>;

  const extraKeys = [...new Set(rows.flatMap((r) => Object.keys(r.specs)))];
  const attrs: [string, (r: Row) => string][] = [
    ["Price", (r) => formatNaira(r.price)],
    ["Rating", (r) => (r.ratingCount ? `${r.ratingAvg.toFixed(1)} / 5 (${r.ratingCount})` : "—")],
    ["Availability", (r) => (r.stock > 0 ? "In stock" : "Out of stock")],
    ["Brand", (r) => r.brand?.name ?? "—"],
    ["Category", (r) => r.category.name],
    ["Condition", (r) => CONDITION_LABEL[r.condition]],
    ["Processor", (r) => r.processor ?? "—"],
    ["RAM", (r) => (r.ramGb ? `${r.ramGb}GB` : "—")],
    ["Storage", (r) => formatStorage(r.storageGb) || "—"],
    ["Screen", (r) => (r.screenInches ? `${r.screenInches}"` : "—")],
    ["Graphics", (r) => r.gpu ?? "—"],
    ["Operating system", (r) => r.os ?? "—"],
    ["Colour", (r) => r.color ?? "—"],
    ["Warranty", (r) => (r.warrantyMonths ? `${r.warrantyMonths} months` : "—")],
    ...extraKeys.map((k) => [k, (r: Row) => r.specs[k] ?? "—"] as [string, (r: Row) => string]),
  ];
  const shown = diffOnly ? attrs.filter(([, f]) => new Set(rows.map(f)).size > 1) : attrs;

  return (
    <div className="container-x py-8">
      <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} className="size-4 accent-[#152CFF]" /> Show differences only</label>
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-40 bg-white p-4 text-left align-bottom font-display text-xs tracking-wide text-muted uppercase">{rows.length} products</th>
              {rows.map((r) => (
                <th key={r.id} className="min-w-[200px] border-l border-line p-4 text-left align-top font-normal">
                  <div className="relative">
                    <button onClick={() => toggleCompare(r.slug)} aria-label={`Remove ${r.name}`} className="absolute -top-1 -right-1 grid size-8 place-items-center rounded-full bg-cloud text-muted hover:text-danger"><X size={15} /></button>
                    <Link href={`/product/${r.slug}`} className="relative mx-auto block aspect-square w-32 rounded-xl bg-cloud">{r.images[0] && <Image src={r.images[0].url} alt="" fill sizes="128px" className="object-contain p-3" />}</Link>
                    <Link href={`/product/${r.slug}`} className="mt-3 line-clamp-2 font-semibold text-navy hover:text-blue">{r.name}</Link>
                    {r.ratingCount > 0 && <Stars value={r.ratingAvg} />}
                    <button disabled={r.stock <= 0} onClick={() => addToCart({ productId: r.id, slug: r.slug, name: r.name, price: r.price, image: r.images[0]?.url ?? null })} className="btn-primary btn-sm mt-3 w-full"><ShoppingBag size={14} /> Add to cart</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(([label, f], i) => (
              <tr key={label} className={i % 2 ? "" : "bg-cloud/60"}>
                <th scope="row" className={`sticky left-0 z-10 p-4 text-left text-xs font-semibold text-muted ${i % 2 ? "bg-white" : "bg-[#f7f8fd]"}`}>{label}</th>
                {rows.map((r) => <td key={r.id} className={`border-l border-line p-4 ${label === "Price" ? "font-display font-extrabold text-navy" : "text-ink"}`}>{f(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
