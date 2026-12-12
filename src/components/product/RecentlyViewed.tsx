"use client";
import { useEffect, useState } from "react";
import { History, X } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { ProductCard } from "./ProductCard";
import { RailScroller } from "./RailScroller";

/** Recently viewed products live on this device (like the cart for guests). The mobile app keeps its own list. */
export const RECENT_KEY = "kth_recent_v1";
const MAX = 12;

export function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Put on a product page to remember the visit. */
export function TrackView({ id }: { id: string }) {
  useEffect(() => {
    try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, MAX))); } catch { /* private mode */ }
  }, [id]);
  return null;
}

export function RecentlyViewed({ excludeId, compact = false, title = "Recently viewed" }: { excludeId?: string; compact?: boolean; title?: string }) {
  const [items, setItems] = useState<P[]>([]);
  useEffect(() => {
    const ids = readRecent().filter((x) => x !== excludeId);
    if (!ids.length) return;
    fetch(`/api/v1/products?ids=${ids.join(",")}&pageSize=${MAX}`)
      .then((r) => r.json())
      .then((j) => setItems(ids.map((id) => (j.data?.items as P[] | undefined)?.find((p) => p.id === id)).filter((p): p is P => !!p)))
      .catch(() => {});
  }, [excludeId]);
  if (items.length < (compact ? 1 : 2)) return null;
  const clear = () => { localStorage.removeItem(RECENT_KEY); setItems([]); };

  if (compact)
    return (
      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase"><History size={16} className="text-blue" /> {title}</h2><button onClick={clear} className="text-xs font-semibold text-muted hover:text-danger">Clear</button></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    );

  return (
    <section className="container-x py-10 sm:py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Pick up where you left off</p>
          <h2 className="h-display text-3xl sm:text-5xl">{title}</h2>
        </div>
        <button onClick={clear} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-muted hover:text-danger"><X size={15} /> Clear</button>
      </div>
      <RailScroller>
        {items.map((p) => (
          <div key={p.id} className="w-[64%] shrink-0 sm:w-[38%] md:w-[30%] lg:w-[23%] xl:w-[19%]"><ProductCard p={p} /></div>
        ))}
      </RailScroller>
    </section>
  );
}
