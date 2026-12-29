"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, Loader2, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useStore } from "../store/StoreProvider";
import { Price } from "../ui/Price";
import { Stars } from "../ui/Stars";
import { CONDITION_LABEL } from "@/lib/constants";
import { formatStorage } from "@/lib/format";

type Detail = {
  id: string; slug: string; name: string; price: number; compareAtPrice: number | null; stock: number; condition: string;
  shortDescription: string | null; ratingAvg: number; ratingCount: number; processor: string | null; ramGb: number | null; storageGb: number | null;
  screenInches: number | null; warrantyMonths: number; brand: { name: string } | null; category: { name: string };
  images: { url: string; alt: string | null }[];
};

/** Open the quick view for a product from anywhere: openQuickView("slug"). */
export const openQuickView = (slug: string) => window.dispatchEvent(new CustomEvent("kth:quickview", { detail: slug }));

/** One modal for the whole store (bottom sheet on phones). Loads the product from the same API the app uses. */
export function QuickView() {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [slug, setSlug] = useState<string | null>(null);
  const [p, setP] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => { setSlug(null); lastFocus.current?.focus?.(); }, []);

  useEffect(() => {
    const onOpen = (e: Event) => { lastFocus.current = document.activeElement as HTMLElement; setSlug((e as CustomEvent<string>).detail); };
    window.addEventListener("kth:quickview", onOpen);
    return () => window.removeEventListener("kth:quickview", onOpen);
  }, []);

  useEffect(() => {
    if (!slug) return;
    setP(null); setErr(""); setImg(0); setQty(1);
    fetch(`/api/v1/products/${encodeURIComponent(slug)}`).then((r) => r.json()).then((j) => (j.ok ? setP(j.data) : setErr(j.error?.message ?? "Couldn't load product"))).catch(() => setErr("Couldn't load product"));
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => closeRef.current?.focus(), 30);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [slug, close]);

  if (!slug) return null;
  const out = !!p && p.stock <= 0;
  const saved = !!p && wishlist.includes(p.id);
  const specs = p ? [p.processor, p.ramGb && `${p.ramGb}GB RAM`, formatStorage(p.storageGb) && `${formatStorage(p.storageGb)} storage`, p.screenInches && `${p.screenInches}" display`, p.warrantyMonths ? `${p.warrantyMonths}-month warranty` : null].filter(Boolean) as string[] : [];

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={p ? `Quick view: ${p.name}` : "Quick view"}>
      <div className="kth-fade-in absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={close} />
      <div className="kth-sheet-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
        <button ref={closeRef} onClick={close} className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full border border-line bg-white/90 text-navy backdrop-blur hover:bg-cloud" aria-label="Close quick view"><X size={18} /></button>
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line sm:hidden" />
        {!p ? (
          <div className="grid h-80 place-items-center text-muted">{err || <Loader2 className="animate-spin" />}</div>
        ) : (
          <div className="grid gap-5 p-4 sm:grid-cols-2 sm:gap-8 sm:p-7">
            <div>
              <div className="kth-keep relative aspect-square overflow-hidden rounded-[22px] bg-gradient-to-b from-ice to-[#eef0fb]">
                <Image src={p.images[img]?.url ?? "/products/laptop-silver.svg"} alt={p.images[img]?.alt ?? p.name} fill sizes="(max-width: 640px) 90vw, 420px" className="kth-photo object-contain p-6" />
              </div>
              {p.images.length > 1 && (
                <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto">
                  {p.images.slice(0, 6).map((im, i) => (
                    <button key={im.url} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={`kth-keep relative size-14 shrink-0 overflow-hidden rounded-xl border-2 bg-cloud ${i === img ? "border-blue" : "border-transparent"}`}>
                      <Image src={im.url} alt="" fill sizes="56px" className="kth-photo object-contain p-1" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <p className="text-xs font-bold tracking-wider text-blue uppercase">{p.brand?.name ?? p.category.name}{p.condition !== "NEW" && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">{CONDITION_LABEL[p.condition]}</span>}</p>
              <h2 className="mt-2 pr-10 text-2xl leading-tight font-extrabold sm:text-3xl">{p.name}</h2>
              {p.ratingCount > 0 && <p className="mt-2 flex items-center gap-2 text-sm"><Stars value={p.ratingAvg} size={14} /><span className="text-muted">{p.ratingAvg.toFixed(1)} · {p.ratingCount} reviews</span></p>}
              <div className="mt-4"><Price price={p.price} compareAt={p.compareAtPrice} size="lg" /></div>
              <p className={`mt-2 text-sm font-semibold ${p.stock > 3 ? "text-success" : p.stock > 0 ? "text-warning" : "text-danger"}`}>{p.stock > 3 ? "In stock, ready to ship" : p.stock > 0 ? "Confirm availability on WhatsApp" : "Out of stock"}</p>
              {p.shortDescription && <p className="mt-3 line-clamp-3 text-sm text-muted">{p.shortDescription}</p>}
              {specs.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5">{specs.map((s) => <li key={s} className="rounded-lg border border-line bg-cloud/60 px-2.5 py-1 text-xs font-medium text-navy">{s}</li>)}</ul>}
              <div className="mt-auto pt-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-12 items-center rounded-full border border-line">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center text-navy" aria-label="Fewer"><Minus size={15} /></button>
                    <span className="w-7 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(Math.max(1, p.stock), 20, q + 1))} className="grid size-11 place-items-center text-navy" aria-label="More"><Plus size={15} /></button>
                  </div>
                  <button disabled={out} onClick={() => { addToCart({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.url ?? null }, qty); close(); }} className="btn-primary h-12 flex-1"><ShoppingBag size={17} /> {out ? "Out of stock" : "Add to cart"}</button>
                  <button onClick={() => toggleWishlist(p.id, p.name)} aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} className={`grid size-12 shrink-0 place-items-center rounded-full border ${saved ? "border-violet/30 text-violet" : "border-line text-navy/60 hover:text-violet"}`}><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
                </div>
                <Link href={`/product/${p.slug}`} onClick={() => setSlug(null)} className="mt-4 flex items-center justify-center gap-1 text-sm font-bold text-blue">See full details <ArrowUpRight size={15} /></Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
