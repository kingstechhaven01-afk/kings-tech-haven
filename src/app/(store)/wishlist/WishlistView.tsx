"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BellRing, Heart, TrendingDown } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { ProductGrid } from "@/components/product/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { api } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import type { ProductCard } from "@/lib/services/catalog";

type Saved = ProductCard & { priceWhenSaved?: number | null; priceDrop?: number };

export function WishlistView() {
  const { wishlist, ready, user } = useStore();
  const [items, setItems] = useState<Saved[] | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (!wishlist.length) return setItems([]);
    // Signed in: account wishlist (knows the price when saved). Guest: current data for the saved IDs on this device.
    const load = user
      ? api<Saved[]>("/wishlist").then((server) => {
          const missing = wishlist.filter((id) => !server.some((s) => s.id === id));
          if (!missing.length) return server;
          return fetch(`/api/v1/products?ids=${missing.join(",")}&pageSize=60`).then((r) => r.json()).then((j) => [...server, ...((j.data?.items ?? []) as Saved[])]);
        })
      : fetch(`/api/v1/products?ids=${wishlist.join(",")}&pageSize=60`).then((r) => r.json()).then((j) => (j.data?.items ?? []) as Saved[]);
    load.then(setItems).catch(() => setItems([]));
  }, [wishlist, ready, user]);
  if (items === null) return <p className="container-x py-16 text-center text-muted">Loading…</p>;
  if (!items.length) return <div className="container-x py-12"><EmptyState icon={<Heart size={28} />} title="Your wishlist is empty" body="Tap the heart on any product to save it. We'll let you know when the price drops." cta={{ href: "/shop", label: "Discover products" }} /></div>;
  const ordered = wishlist.map((id) => items.find((p) => p.id === id)).filter((p): p is Saved => !!p);
  const drops = ordered.filter((p) => (p.priceDrop ?? 0) > 0);
  return (
    <div className="container-x space-y-6 py-8">
      {user ? (
        <p className="flex items-center gap-2 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-navy"><BellRing size={16} className="shrink-0 text-blue" /> Price-drop alerts are on. We&apos;ll email you and show an alert in your account when anything here gets cheaper.</p>
      ) : (
        <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-navy"><BellRing size={16} className="shrink-0 text-blue" /> Want to know when these get cheaper? <Link href="/login?next=/wishlist" className="font-semibold text-blue">Sign in</Link> or <Link href="/register?next=/wishlist" className="font-semibold text-blue">create a free account</Link> for price-drop alerts.</p>
      )}
      {drops.length > 0 && (
        <section className="kth-keep rounded-[24px] bg-gradient-to-r from-emerald-500 to-teal-500 p-5 text-white">
          <h2 className="flex items-center gap-2 font-display text-sm font-extrabold text-white uppercase"><TrendingDown size={18} /> Price dropped since you saved {drops.length === 1 ? "it" : "them"}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {drops.map((p) => (
              <li key={p.id}><Link href={`/product/${p.slug}`} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-white/15 px-4 py-2.5 hover:bg-white/25"><span className="font-semibold">{p.name}</span><span>Now <b>{formatNaira(p.price)}</b> <span className="text-white/75 line-through">{formatNaira(p.priceWhenSaved!)}</span> · save {formatNaira(p.priceDrop!)}</span></Link></li>
            ))}
          </ul>
        </section>
      )}
      <ProductGrid products={ordered} cols="wide" />
    </div>
  );
}
