"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { formatNaira } from "@/lib/format";
import { GitCompareArrows, Heart, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { useStore } from "../store/StoreProvider";

export function BuyBox({ p }: { p: { id: string; slug: string; name: string; price: number; stock: number; image: string | null } }) {
  const { addToCart, wishlist, toggleWishlist, compare, toggleCompare } = useStore();
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const out = p.stock <= 0;
  const saved = wishlist.includes(p.id);
  const line = { productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image };
  // Sticky buy bar: slides in once the main buttons scroll out of view.
  const ref = useRef<HTMLDivElement>(null);
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (p.price <= 0) return <p className="rounded-2xl border border-blue/20 bg-ice px-4 py-3 text-sm font-medium text-navy">Please request the current price before ordering. Use the WhatsApp enquiry button below.</p>;
  return (
    <div ref={ref} className="space-y-3">
      <div className={`fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-40 transition-all duration-500 ease-[var(--ease-out-expo)] md:bottom-0 ${sticky ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`} aria-hidden={!sticky}>
        <div className="container-x pb-3">
          <div className="glass-light flex items-center gap-3 rounded-[22px] p-2 pr-2 shadow-[0_20px_50px_-20px_rgb(0_8_79/.45)]">
            {p.image && <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl bg-white"><Image src={p.image} alt="" fill sizes="48px" className="kth-photo object-contain p-1" /></span>}
            <span className="min-w-0 flex-1"><span className="line-clamp-1 text-[13px] font-semibold text-navy">{p.name}</span><span className="font-display text-sm font-bold text-blue">{formatNaira(p.price)}</span></span>
            <button tabIndex={sticky ? 0 : -1} disabled={out} onClick={() => addToCart(line, qty)} className="btn-dark h-11 shrink-0"><ShoppingBag size={16} /> <span className="hidden sm:inline">Add to cart</span><span className="sm:hidden">Add</span></button>
            <button tabIndex={sticky ? 0 : -1} disabled={out} onClick={() => { addToCart(line, qty, { silent: true }); router.push("/checkout"); }} className="btn-primary hidden h-11 shrink-0 sm:inline-flex"><Zap size={16} /> Buy now</button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-line">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="grid size-12 place-items-center text-navy hover:text-blue"><Minus size={16} /></button>
          <span className="w-8 text-center font-semibold" aria-live="polite" aria-label="Quantity">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(Math.min(20, p.stock || 1), q + 1))} aria-label="Increase quantity" className="grid size-12 place-items-center text-navy hover:text-blue"><Plus size={16} /></button>
        </div>
        <button disabled={out} onClick={() => addToCart(line, qty)} className="btn-dark btn-lg h-12 flex-1"><ShoppingBag size={17} /> {out ? "Out of stock" : "Add to cart"}</button>
      </div>
      <button disabled={out} onClick={() => { addToCart(line, qty, { silent: true }); router.push("/checkout"); }} className="btn-primary btn-lg h-12 w-full"><Zap size={17} /> Buy now</button>
      <div className="flex gap-2">
        <button onClick={() => toggleWishlist(p.id, p.name)} aria-pressed={saved} className={`btn-outline flex-1 ${saved ? "border-violet/40 text-violet" : ""}`}><Heart size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Wishlist"}</button>
        <button onClick={() => toggleCompare(p.slug, p.name)} aria-pressed={compare.includes(p.slug)} className={`btn-outline flex-1 ${compare.includes(p.slug) ? "border-blue/40 text-blue" : ""}`}><GitCompareArrows size={16} /> {compare.includes(p.slug) ? "Comparing" : "Compare"}</button>
      </div>
      {compare.includes(p.slug) && compare.length > 1 && <Link href="/compare" className="block text-center text-xs font-semibold text-blue">Compare {compare.length} products →</Link>}
    </div>
  );
}
