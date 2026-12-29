"use client";
import Image from "next/image";
import Link from "next/link";
import { Eye, GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import { openQuickView } from "./QuickView";
import type { ProductCard as P } from "@/lib/services/catalog";
import { Price } from "../ui/Price";
import { Stars } from "../ui/Stars";
import { useStore } from "../store/StoreProvider";
import { discountPercent, formatStorage } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/constants";
import { PromoBadge } from "../celebrations/PromoContext";
import { DEFAULT_SETTINGS } from "@/lib/site";

export function ProductCard({ p, priority = false }: { p: P; priority?: boolean }) {
  const { addToCart, wishlist, toggleWishlist, compare, toggleCompare } = useStore();
  const img = p.images[0]?.url ?? "/products/photo-pending.svg";
  const saved = wishlist.includes(p.id);
  const comparing = compare.includes(p.slug);
  const off = discountPercent(p.price, p.compareAtPrice);
  const spec = [p.processor, p.ramGb && `${p.ramGb}GB RAM`, formatStorage(p.storageGb)].filter(Boolean).join(" · ");
  const needsQuote = p.price <= 0;
  const out = p.stock <= 0 || needsQuote;
  const enquiryHref = "https://wa.me/" + DEFAULT_SETTINGS.whatsapp + "?text=" + encodeURIComponent("Hello King’s Tech Haven, please confirm the current price and availability for " + p.name + ".");
  const alt = p.images[1]?.url;

  return (
    <article data-tilt="6" data-spotlight className="kth-glow-border group relative flex h-full flex-col rounded-[24px] border border-line bg-white hover:border-transparent hover:shadow-[0_30px_60px_-28px_rgb(21_44_255/.45)]">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
        {p.isBestSeller && <span className="rounded-md bg-gradient-to-r from-blue to-violet px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">Best seller</span>}
        {off > 0 && <span className="rounded-md bg-violet px-2 py-0.5 text-[10px] font-bold text-white">−{off}%</span>}
        {p.isNewArrival && !p.isBestSeller && <span className="rounded-md bg-navy px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">New</span>}
        {p.condition !== "NEW" && <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">{CONDITION_LABEL[p.condition]}</span>}
        {(p.category.slug === "laptops" || p.category.parent?.slug === "laptops") && <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Free bag + wireless mouse</span>}
        {(p.category.slug === "smartphones" || p.category.parent?.slug === "smartphones") && <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">Free pouch + screen guard</span>}
        <PromoBadge product={p} />
      </div>
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={saved}
          className={`grid size-9 place-items-center rounded-full border bg-white/90 backdrop-blur transition ${saved ? "border-violet/30 text-violet" : "border-line text-navy/60 hover:text-violet"}`}
        >
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(p.slug, p.name)}
          aria-label={comparing ? "Remove from compare" : "Add to compare"}
          aria-pressed={comparing}
          className={`grid size-9 place-items-center rounded-full border bg-white/90 backdrop-blur transition md:opacity-0 md:group-hover:opacity-100 ${comparing ? "border-blue/30 text-blue md:opacity-100" : "border-line text-navy/60 hover:text-blue"}`}
        >
          <GitCompareArrows size={15} />
        </button>
        <button
          type="button"
          onClick={() => openQuickView(p.slug)}
          aria-label={`Quick view ${p.name}`}
          title="Quick view"
          className="grid size-9 place-items-center rounded-full border border-line bg-white/90 text-navy/60 backdrop-blur transition hover:text-blue md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        >
          <Eye size={15} />
        </button>
      </div>

      <Link href={`/product/${p.slug}`} className="kth-keep m-1.5 block overflow-hidden rounded-[19px] bg-gradient-to-b from-ice to-[#eef0fb]" tabIndex={-1} aria-hidden>
        <div className="relative aspect-square">
          <Image src={img} alt={p.images[0]?.alt ?? p.name} fill sizes="(max-width: 640px) 64vw, (max-width: 1024px) 33vw, 20vw" className={`kth-photo object-contain p-5 transition duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.07] ${alt ? "group-hover:opacity-0" : ""}`} priority={priority} />
          {alt && <Image src={alt} alt="" fill sizes="(max-width: 640px) 64vw, (max-width: 1024px) 33vw, 20vw" className="kth-photo scale-95 object-contain p-5 opacity-0 transition duration-700 ease-[var(--ease-out-expo)] group-hover:scale-100 group-hover:opacity-100" />}
          {img.startsWith("/products/") && img.endsWith(".svg") && <span className="absolute inset-x-0 bottom-2 text-center text-[10px] font-medium text-navy/50">Illustration. Ask us for real photos</span>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 px-3.5 pt-2 pb-3.5 sm:px-4 sm:pb-4">
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">{p.brand?.name ?? p.category.name}</p>
        <h3 className="line-clamp-2 min-h-[2.6em] font-sans text-[13.5px] leading-snug font-semibold text-ink">
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-blue focus:outline-none">{p.name}</Link>
        </h3>
        {spec && <p className="line-clamp-1 text-[11.5px] text-muted">{spec}</p>}
        {p.ratingCount > 0 && <Stars value={p.ratingAvg} count={p.ratingCount} />}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <Price price={p.price} compareAt={p.compareAtPrice} />
          {out ? <a href={enquiryHref} target="_blank" rel="noopener noreferrer" className="kth-cart-btn relative z-10 flex h-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] px-3 text-xs font-semibold text-white">Enquire</a> : <button
            type="button"
            onClick={() => addToCart({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: img })}
            className="kth-cart-btn relative z-10 flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-navy px-3 text-white transition-all duration-500 ease-[var(--ease-out-expo)] hover:bg-gradient-to-r hover:from-blue hover:to-violet active:scale-95"
            aria-label={`Add ${p.name} to cart`}
            title="Add to cart"
          >
            <ShoppingBag size={16} className="shrink-0" />
            <span className="hidden max-w-0 overflow-hidden text-xs font-semibold whitespace-nowrap transition-all duration-500 ease-[var(--ease-out-expo)] lg:inline lg:group-hover:max-w-[40px]">Add</span>
          </button>}
        </div>
        {needsQuote ? <p className="text-[11px] font-semibold text-blue">Message us for pricing and sourcing</p> : out ? <p className="text-[11px] font-semibold text-blue">Availability on request</p> : p.stock <= 3 ? <p className="text-[11px] font-semibold text-warning">Confirm availability</p> : null}
      </div>
    </article>
  );
}

export function ProductGrid({ products, cols = "default" }: { products: P[]; cols?: "default" | "wide" }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 ${cols === "wide" ? "lg:grid-cols-4 xl:grid-cols-5" : "lg:grid-cols-3 xl:grid-cols-4"}`}>
      {products.map((p, i) => <div key={p.id} data-reveal style={{ "--i": i % 4 } as React.CSSProperties}><ProductCard p={p} priority={i < 4} /></div>)}
    </div>
  );
}
