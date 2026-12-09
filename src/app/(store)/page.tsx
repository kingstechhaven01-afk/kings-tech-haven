import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CreditCard, Headphones, MapPin, RotateCcw, ShieldCheck, Truck, Wrench } from "lucide-react";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { ProductRail } from "@/components/product/ProductRail";
import { AskAiBanner } from "@/components/assistant/AskAiBanner";
import { getHomeData } from "@/lib/services/catalog";
import { getSettings } from "@/lib/settings";
import { Stars } from "@/components/ui/Stars";
import { SITE } from "@/lib/site";

export const revalidate = 300;

const TRUST = [
  { icon: BadgeCheck, title: "100% genuine products", body: "Sourced from trusted suppliers" },
  { icon: ShieldCheck, title: "Real warranty", body: "Up to 12 months on every device" },
  { icon: Truck, title: "Nationwide delivery", body: "Same-day in Benin City" },
  { icon: CreditCard, title: "Secure checkout", body: "Paystack, Flutterwave & transfer" },
];

const QUICK = [
  { slug: "smartphones", label: "Mobiles", img: "/products/phone-titanium.svg" },
  { slug: "laptops", label: "Laptops", img: "/products/laptop-silver.svg" },
  { slug: "audio", label: "Audio", img: "/products/headphones-black.svg" },
  { slug: "accessories", label: "Accessories", img: "/products/earbuds-white.svg" },
  { slug: "wearables", label: "Smart watches", img: "/products/watch-black.svg" },
  { slug: "tablets", label: "Tablets", img: "/products/tablet-silver.svg" },
  { slug: "gaming", label: "Gaming", img: "/products/controller-white.svg" },
];

const TESTIMONIALS = [
  { name: "Osaro E.", city: "Benin City", text: "Bought a UK-used EliteBook. It works like new and they even installed my software. Very honest people." },
  { name: "Chioma N.", city: "Warri", text: "My iPhone arrived in two days, sealed and genuine. Paid with Paystack with no wahala." },
  { name: "Tunde A.", city: "Lagos", text: "Their custom gaming PC is a beast. Clean cable management and they explained every part." },
];

export default async function HomePage() {
  const [{ bestSellers, newArrivals, deals, categories, brands }, s] = await Promise.all([getHomeData(), getSettings()]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/brand/icon-512.png`,
    telephone: s.phone,
    email: s.email,
    address: { "@type": "PostalAddress", streetAddress: "Mission Road, beside Sam Standard Furnitures", addressLocality: "Benin City", addressRegion: "Edo", addressCountry: "NG" },
    slogan: s.tagline,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x pt-4 sm:pt-6">
        <HeroCarousel />

        {/* Trust badges */}
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-3 sm:px-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue"><Icon size={19} /></span>
              <span className="min-w-0"><span className="block text-[12.5px] leading-tight font-semibold text-navy sm:text-[13px]">{title}</span><span className="hidden text-[11.5px] text-muted sm:block">{body}</span></span>
            </li>
          ))}
        </ul>

        {/* Quick category strip */}
        <ul className="scrollbar-none -mx-4 mt-6 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {QUICK.map((q) => (
            <li key={q.slug} className="shrink-0">
              <Link href={`/category/${q.slug}`} className="group flex w-[150px] items-center gap-3 rounded-2xl border border-line bg-white p-2.5 transition hover:border-blue/30 hover:shadow-[var(--shadow-card)] sm:w-auto">
                <span className="relative size-12 shrink-0 rounded-xl bg-cloud"><Image src={q.img} alt="" fill sizes="48px" className="object-contain p-1.5 transition group-hover:scale-110" /></span>
                <span><span className="block font-display text-[11.5px] font-bold tracking-wide text-navy uppercase">{q.label}</span><span className="text-[11px] text-muted group-hover:text-blue">Shop now</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <AskAiBanner />

      {/* Popular categories */}
      <section className="container-x py-10">
        <div className="mb-5 flex items-end justify-between">
          <div><p className="eyebrow mb-1">Find your fit</p><h2 className="h-section">Popular categories</h2></div>
          <Link href="/shop" className="flex items-center gap-1 text-xs font-bold tracking-wide text-blue uppercase">View all <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((c, n) => (
            <Link key={c.id} href={`/category/${c.slug}`} className={`group relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-gradient-to-b from-cloud to-white p-4 transition hover:border-blue/25 hover:shadow-[var(--shadow-glow)]`}>
              <div className="relative mx-auto aspect-square w-full max-w-[120px] sm:max-w-[180px]"><Image src={c.image ?? "/products/laptop-silver.svg"} alt="" fill sizes="(max-width: 640px) 45vw, 18vw" className="object-contain transition duration-500 group-hover:scale-105" /></div>
              <h3 className="mt-2 text-center font-display text-[12.5px] font-extrabold tracking-wide uppercase">{c.name}</h3>
              <p className="text-center text-[11px] text-muted">{c._count.products + c.children.reduce((sum, k) => sum + k._count.products, 0)} products</p>
            </Link>
          ))}
        </div>
      </section>

      <ProductRail eyebrow="Customers love these" title="Best sellers" href="/shop?sort=popular" products={bestSellers} />

      {/* Promo banners */}
      <section className="container-x grid gap-4 py-6 md:grid-cols-2">
        <Link href="/category/gaming" className="group relative flex min-h-[220px] overflow-hidden rounded-[24px] bg-navy p-7 text-white sm:p-9">
          <div className="pointer-events-none absolute -right-10 -bottom-16 size-72 rounded-full bg-violet/40 blur-3xl" />
          <div className="relative z-10 max-w-[55%]">
            <p className="font-display text-[11px] font-bold tracking-[0.16em] text-sky-300 uppercase">Built in Benin City</p>
            <h3 className="mt-2 text-2xl leading-tight font-extrabold text-white">Custom gaming PCs</h3>
            <p className="mt-2 text-sm text-white/70">Assembled, tested and warrantied by our technicians.</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">Explore <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
          </div>
          <div className="absolute top-1/2 right-2 aspect-square w-[46%] -translate-y-1/2"><Image src="/products/desktop-gaming.svg" alt="" fill sizes="25vw" className="object-contain transition duration-500 group-hover:scale-105" /></div>
        </Link>
        <Link href="/shop?condition=UK_USED" className="group relative flex min-h-[220px] overflow-hidden rounded-[24px] bg-gradient-to-br from-blue to-violet p-7 text-white sm:p-9">
          <div className="relative z-10 max-w-[55%]">
            <p className="font-display text-[11px] font-bold tracking-[0.16em] text-white/80 uppercase">Smart savings</p>
            <h3 className="mt-2 text-2xl leading-tight font-extrabold text-white">Quality UK-used laptops</h3>
            <p className="mt-2 text-sm text-white/80">Tested, cleaned and covered by a 6-month warranty.</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">Shop UK-used <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
          </div>
          <div className="absolute top-1/2 right-0 aspect-square w-[50%] -translate-y-1/2"><Image src="/products/laptop-silver.svg" alt="" fill sizes="25vw" className="object-contain transition duration-500 group-hover:scale-105" /></div>
        </Link>
      </section>

      <ProductRail eyebrow="Limited time" title="Hot deals" href="/shop?sale=1" products={deals} />
      <ProductRail eyebrow="Just landed" title="New arrivals" href="/shop?sort=newest" products={newArrivals} />

      {/* Brands */}
      <section className="container-x py-8">
        <h2 className="h-section mb-5">Shop by brand</h2>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <Link key={b.id} href={`/shop?brand=${b.slug}`} className="rounded-full border border-line bg-white px-4 py-2 font-display text-[12.5px] font-bold text-navy transition hover:border-blue hover:text-blue">{b.name}</Link>
          ))}
        </div>
      </section>

      {/* Why us */}
      <section className="container-x py-10">
        <div className="brand-glow grid gap-8 rounded-[28px] border border-line bg-cloud/50 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <p className="eyebrow">Why King&apos;s Tech Haven</p>
            <h2 className="mt-2 text-3xl leading-tight font-extrabold uppercase">{s.tagline}</h2>
            <p className="mt-3 text-muted">We&apos;re a Benin City tech store built on honesty: genuine products, real warranty and people who actually know tech.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/about" className="btn-dark">Our story</Link>
              <Link href="/contact" className="btn-outline"><MapPin size={15} /> Visit the store</Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Wrench, t: "Setup & support", b: "We install your software, transfer your data and show you around your new device." },
              { icon: RotateCcw, t: "7-day returns", b: "Faulty on arrival? We'll repair, replace or refund. See our policy." },
              { icon: Headphones, t: "Real humans", b: `Call or WhatsApp ${s.phone}. We reply fast.` },
              { icon: CreditCard, t: "Flexible payment", b: "Card, bank transfer, USSD, or pay on pickup in Benin City." },
            ].map(({ icon: Icon, t, b }) => (
              <div key={t} className="card p-5"><Icon className="text-blue" size={22} /><h3 className="mt-3 text-[15px] font-bold">{t}</h3><p className="mt-1 text-sm text-muted">{b}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x py-8">
        <h2 className="h-section mb-5">What customers say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card p-6">
              <Stars value={5} size={15} />
              <blockquote className="mt-3 text-[14.5px] leading-relaxed text-ink">“{t.text}”</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-navy">{t.name} <span className="font-normal text-muted">· {t.city}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
