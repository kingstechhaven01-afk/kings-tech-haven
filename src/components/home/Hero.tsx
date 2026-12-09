import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { formatNaira } from "@/lib/format";
import { Words } from "../motion/Words";
import { RotatingWord } from "../motion/RotatingWord";
import { Counter } from "../motion/Counter";
import { AskAiButton } from "./AskAiButton";

const FALLBACK = [
  { slug: "", name: "Laptops", price: 0, img: "/products/laptop-navy.svg" },
  { slug: "", name: "Smartphones", price: 0, img: "/products/phone-titanium.svg" },
  { slug: "", name: "Audio", price: 0, img: "/products/headphones-black.svg" },
];

/**
 * Cinematic hero: animated aurora, kinetic headline, live counters and a floating
 * product stage that follows the pointer. Works with real photos (white background)
 * because every product sits on a light card and uses multiply blending.
 */
export function Hero({ featured, productCount, tagline }: { featured: P[]; productCount: number; tagline: string }) {
  const items = featured.length >= 3
    ? featured.slice(0, 3).map((p) => ({ slug: p.slug, name: p.name, price: p.price, img: p.images[0]?.url ?? "/products/laptop-navy.svg" }))
    : FALLBACK;
  const [main, side1, side2] = items;
  const [l1, l2] = tagline.includes(".") ? tagline.split(".").filter(Boolean).map((s) => s.trim() + ".") : ["Big Tech.", "Big Possibilities."];

  return (
    <section className="kth-keep relative isolate overflow-hidden bg-navy-900 text-white sm:mx-4 sm:mt-4 sm:rounded-[36px] lg:mx-6" data-parallax>
      <div className="kth-aurora opacity-70" />
      <div className="kth-grid-lines" />
      <div className="kth-noise" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy-900 to-transparent" />

      <div className="container-x relative grid min-h-[640px] items-center gap-10 pt-12 pb-14 lg:min-h-[720px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-16">
        <div>
          <p className="glass inline-flex animate-fade-up items-center gap-2 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-white/85">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-400" /></span>
            Open now in Benin City · Delivering across Nigeria
          </p>

          <h1 className="h-display mt-7 text-[50px] text-white sm:text-7xl lg:text-[80px] xl:text-[88px]">
            <Words text={l1} />
            <br />
            <Words text={l2 ?? "Big Possibilities."} start={2} wordClassName="kth-gradient-text" />
          </h1>

          <p className="mt-6 max-w-lg animate-[fade-up_.8s_.5s_var(--ease-out-expo)_both] text-[16px] leading-relaxed text-white/70 sm:text-lg">
            Genuine{" "}
            <RotatingWord className="font-semibold text-white" words={["laptops", "iPhones", "Samsung phones", "gaming rigs", "smartwatches", "headphones"]} />, tested, warrantied and delivered to your door.
          </p>

          <div className="mt-8 flex animate-[fade-up_.8s_.65s_var(--ease-out-expo)_both] flex-wrap gap-3">
            <Link href="/shop" data-magnetic className="btn btn-lg kth-shine relative bg-white text-navy shadow-[0_10px_40px_-10px_rgb(120_140_255/.8)] hover:bg-white">
              Shop the store <ArrowRight size={17} />
            </Link>
            <AskAiButton />
          </div>

          <dl className="mt-12 grid max-w-lg animate-[fade-up_.8s_.8s_var(--ease-out-expo)_both] grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div><dt className="text-[11px] tracking-wide text-white/50 uppercase">In stock</dt><dd className="font-display text-2xl font-extrabold sm:text-3xl"><Counter to={productCount} suffix="+" /></dd></div>
            <div><dt className="text-[11px] tracking-wide text-white/50 uppercase">Warranty</dt><dd className="font-display text-2xl font-extrabold sm:text-3xl"><Counter to={12} suffix=" mo" /></dd></div>
            <div><dt className="text-[11px] tracking-wide text-white/50 uppercase">States</dt><dd className="font-display text-2xl font-extrabold sm:text-3xl"><Counter to={36} /></dd></div>
          </dl>
        </div>

        {/* Product stage */}
        <div className="relative mx-auto aspect-square w-full max-w-[560px] animate-[fade-up_1s_.3s_var(--ease-out-expo)_both]">
          {/* orbit rings */}
          <div className="absolute inset-[6%] rounded-full border border-white/10" />
          <div className="absolute inset-[0%] animate-[kth-orbit_60s_linear_infinite] rounded-full border border-white/[.06]">
            <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-white/70 shadow-[0_0_16px_#fff]" />
          </div>
          <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,rgb(114_0_255/.55),transparent_70%)]" />

          {/* main product */}
          <Link href={main.slug ? `/product/${main.slug}` : "/shop"} className="absolute inset-[17%] block transition-transform duration-500 ease-out" style={{ transform: "translate3d(calc(var(--px,0) * -26px), calc(var(--py,0) * -26px), 0)" }} aria-label={main.name}>
            <div className="kth-float relative size-full overflow-hidden rounded-[40px] bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e9ecff_70%)] shadow-[0_40px_90px_-30px_rgb(21_44_255/.9)]" style={{ "--dur": "7s" } as React.CSSProperties}>
              <Image src={main.img} alt="" fill priority sizes="(max-width: 1024px) 70vw, 32vw" className="kth-photo object-contain p-[12%]" />
            </div>
          </Link>

          {/* side cards */}
          {[{ p: side1, cls: "-left-2 top-[4%] sm:-left-4", d: "5.5s", r: "0deg", depth: 40 }, { p: side2, cls: "-right-2 bottom-[16%] sm:-right-4", d: "6.5s", r: "0deg", depth: 55 }].map(({ p, cls, d, r, depth }) => (
            <Link key={p.img + cls} href={p.slug ? `/product/${p.slug}` : "/shop"} className={`absolute z-10 w-[28%] ${cls} transition-transform duration-500 ease-out`} style={{ transform: `translate3d(calc(var(--px,0) * ${depth}px), calc(var(--py,0) * ${depth}px), 0)` }} aria-label={p.name}>
              <div className="kth-float glass-light rounded-3xl p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/.6)]" style={{ "--dur": d, "--r": r, "--delay": "-1s" } as React.CSSProperties}>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-white"><Image src={p.img} alt="" fill sizes="20vw" className="kth-photo object-contain p-3" /></div>
                <p className="mt-1.5 line-clamp-1 px-1 text-[11px] font-semibold text-navy">{p.name}</p>
                {p.price > 0 && <p className="px-1 pb-0.5 font-display text-[12px] font-extrabold text-blue">{formatNaira(p.price)}</p>}
              </div>
            </Link>
          ))}

          {/* floating chips */}
          <Link href={main.slug ? `/product/${main.slug}` : "/shop"} className="glass absolute bottom-[3%] left-1/2 z-20 flex max-w-[80%] -translate-x-1/2 items-center gap-3 rounded-full py-2 pr-2 pl-4 text-[12px] whitespace-nowrap transition hover:bg-white/15">
            <span className="text-[10px] tracking-[0.25em] text-white/50 uppercase">Featured</span>
            <span className="truncate font-semibold">{main.name}</span>
            {main.price > 0 && <span className="rounded-full bg-white px-3 py-1 font-display text-[12px] font-bold text-navy">{formatNaira(main.price)}</span>}
          </Link>
        </div>
      </div>

      {/* scroll cue */}
      <div className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-white/40 uppercase lg:flex">
        Scroll
        <span className="h-10 w-px overflow-hidden bg-white/10"><span className="block h-1/2 w-full animate-[kth-scroll-cue_1.8s_ease-in-out_infinite] bg-white/70" /></span>
      </div>
    </section>
  );
}
