import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { discountPercent, formatNaira } from "@/lib/format";
import { Countdown } from "./Countdown";
import { AddToCartButton } from "./AddToCartButton";

/** Big dark spotlight on the day's best discount, with a live countdown to midnight. */
export function DealOfTheDay({ deals, fallback = [] }: { deals: P[]; fallback?: P[] }) {
  const onSale = deals.filter((d) => d.stock > 0 && discountPercent(d.price, d.compareAtPrice) > 0);
  const isDeal = onSale.length > 0;
  const inStock = isDeal ? onSale : fallback.filter((d) => d.stock > 0);
  if (!inStock.length) return null;
  // Rotate the featured deal by day so returning visitors see something new.
  const sorted = [...inStock].sort((a, b) => discountPercent(b.price, b.compareAtPrice) - discountPercent(a.price, a.compareAtPrice));
  const day = Math.floor((Date.now() + 3600_000) / 86_400_000);
  const p = sorted[day % Math.min(sorted.length, 4)];
  const img = p.images[0]?.url ?? "/products/laptop-navy.svg";
  const off = discountPercent(p.price, p.compareAtPrice);

  return (
    <section className="container-x py-10 sm:py-14">
      <div data-reveal="clip" className="kth-keep relative isolate grid overflow-hidden rounded-[32px] bg-navy-900 text-white lg:grid-cols-2" data-spotlight="dark">
        <div className="kth-aurora opacity-50" />
        <div className="kth-grid-lines" />
        <div className="relative z-10 p-7 sm:p-12">
          <p className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.25em] uppercase"><Flame size={13} className="text-amber-300" /> {isDeal ? "Deal of the day" : "Pick of the day"}</p>
          <h2 className="h-display mt-5 text-4xl text-white sm:text-5xl">{p.name}</h2>
          <p className="mt-3 text-white/60">{[p.brand?.name, p.processor, p.ramGb && `${p.ramGb}GB RAM`].filter(Boolean).join(" · ")}</p>
          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
            <span className="font-display text-4xl font-extrabold sm:text-5xl">{formatNaira(p.price)}</span>
            {p.compareAtPrice && <span className="pb-1.5 text-lg text-white/40 line-through">{formatNaira(p.compareAtPrice)}</span>}
            {off > 0 && <span className="mb-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-violet">−{off}%</span>}
          </div>
          {p.stock <= 5 && <p className="mt-4 text-sm font-semibold text-amber-300">Only {p.stock} left in stock</p>}
          {isDeal && (
            <>
              <p className="mt-8 mb-3 text-[11px] font-semibold tracking-[0.25em] text-white/50 uppercase">Offer ends at midnight</p>
              <Countdown />
            </>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <AddToCartButton p={{ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: img }} />
            <Link href={`/product/${p.slug}`} className="btn btn-lg glass text-white hover:bg-white/15">View details <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-center p-6 pt-0 sm:p-12 lg:pt-12">
          <div className="absolute size-[70%] rounded-full bg-[radial-gradient(circle,rgb(114_0_255/.6),transparent_70%)]" />
          <Link href={`/product/${p.slug}`} data-tilt="10" className="kth-float relative block aspect-square w-full max-w-[440px] overflow-hidden rounded-[36px] bg-[radial-gradient(circle_at_50%_40%,#fff,#e6e9ff_75%)] shadow-[0_50px_100px_-30px_rgb(21_44_255/.8)]" aria-label={p.name}>
            <Image src={img} alt={p.images[0]?.alt ?? p.name} fill sizes="(max-width: 1024px) 90vw, 40vw" className="kth-photo object-contain p-[10%]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
