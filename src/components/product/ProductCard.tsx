"use client";
import Image from "next/image";
import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { Price } from "../ui/Price";
import { Stars } from "../ui/Stars";
import { useStore } from "../store/StoreProvider";
import { discountPercent, formatStorage } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/constants";

export function ProductCard({ p, priority = false }: { p: P; priority?: boolean }) {
  const { addToCart, wishlist, toggleWishlist, compare, toggleCompare } = useStore();
  const img = p.images[0]?.url ?? "/products/laptop-silver.svg";
  const saved = wishlist.includes(p.id);
  const comparing = compare.includes(p.slug);
  const off = discountPercent(p.price, p.compareAtPrice);
  const spec = [p.processor, p.ramGb && `${p.ramGb}GB RAM`, formatStorage(p.storageGb)].filter(Boolean).join(" · ");
  const out = p.stock <= 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white transition duration-300 hover:-translate-y-0.5 hover:border-blue/20 hover:shadow-[var(--shadow-glow)]">
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {p.isBestSeller && <span className="rounded-md bg-blue px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">Best seller</span>}
        {off > 0 && <span className="rounded-md bg-violet px-2 py-0.5 text-[10px] font-bold text-white">−{off}%</span>}
        {p.isNewArrival && !p.isBestSeller && <span className="rounded-md bg-navy px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">New</span>}
        {p.condition !== "NEW" && <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">{CONDITION_LABEL[p.condition]}</span>}
      </div>
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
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
      </div>

      <Link href={`/product/${p.slug}`} className="block bg-cloud/70" tabIndex={-1} aria-hidden>
        <div className="relative aspect-square">
          <Image src={img} alt={p.images[0]?.alt ?? p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw" className="object-contain p-5 transition duration-500 group-hover:scale-[1.04]" priority={priority} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">{p.brand?.name ?? p.category.name}</p>
        <h3 className="line-clamp-2 min-h-[2.6em] font-sans text-[13.5px] leading-snug font-semibold text-ink">
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-blue focus:outline-none">{p.name}</Link>
        </h3>
        {spec && <p className="line-clamp-1 text-[11.5px] text-muted">{spec}</p>}
        {p.ratingCount > 0 && <Stars value={p.ratingAvg} count={p.ratingCount} />}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <Price price={p.price} compareAt={p.compareAtPrice} />
          <button
            type="button"
            disabled={out}
            onClick={() => addToCart({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: img })}
            className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-navy text-white transition hover:bg-blue disabled:bg-line disabled:text-muted"
            aria-label={out ? "Out of stock" : `Add ${p.name} to cart`}
            title={out ? "Out of stock" : "Add to cart"}
          >
            <ShoppingBag size={16} />
          </button>
        </div>
        {out ? <p className="text-[11px] font-semibold text-danger">Out of stock</p> : p.stock <= 3 ? <p className="text-[11px] font-semibold text-warning">Only {p.stock} left</p> : null}
      </div>
    </article>
  );
}

export function ProductGrid({ products, cols = "default" }: { products: P[]; cols?: "default" | "wide" }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 ${cols === "wide" ? "lg:grid-cols-4 xl:grid-cols-5" : "lg:grid-cols-3 xl:grid-cols-4"}`}>
      {products.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
    </div>
  );
}
