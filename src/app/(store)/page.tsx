import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CreditCard, MapPin, MessageCircle, RotateCcw, ShieldCheck, Truck, Wrench } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { BentoCategories } from "@/components/home/BentoCategories";
import { DealOfTheDay } from "@/components/home/DealOfTheDay";
import { ScrollStory } from "@/components/home/ScrollStory";
import { Marquee } from "@/components/motion/Marquee";
import { ProductRail } from "@/components/product/ProductRail";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { AskAiBanner } from "@/components/assistant/AskAiBanner";
import { getHomeData } from "@/lib/services/catalog";
import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";
import { SITE } from "@/lib/site";
import { FestiveSpecial } from "@/components/celebrations/FestiveSpecial";
import { activePromo, activeSeason, getCampaigns, publicPromo } from "@/lib/campaigns";
import { getAds } from "@/lib/services/ads";
import { listServices, servicePriceLabel } from "@/lib/services/bookings";
import { SponsoredBanner } from "@/components/ads/SponsoredBanner";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import { StoreGifts } from "@/components/home/StoreGifts";

export const revalidate = 300;

const TRUST = [
  { icon: BadgeCheck, t: "100% genuine products" },
  { icon: ShieldCheck, t: "Up to 12-month warranty" },
  { icon: Truck, t: "Same-day delivery in Benin City" },
  { icon: CreditCard, t: "Pay on delivery in Edo or at pickup" },
  { icon: RotateCcw, t: "7-day returns" },
  { icon: Wrench, t: "Free setup & data transfer" },
  { icon: MessageCircle, t: "Real humans on WhatsApp" },
];

export default async function HomePage() {
  const [{ bestSellers, featured: picks, newArrivals, deals, categories, brands }, s, productCount, campaigns, topAds, midAds, services] = await Promise.all([
    getHomeData(),
    getSettings(),
    db.product.count({ where: { status: "ACTIVE" } }),
    getCampaigns(),
    getAds("HOME_TOP").catch(() => []),
    getAds("HOME_MIDDLE", { take: 2 }).catch(() => []),
    listServices().catch(() => []),
  ]);
  const homeServices = [...services.filter((x) => x.isFeatured), ...services.filter((x) => !x.isFeatured)].slice(0, 4);
  const season = activeSeason(campaigns);
  const promo = publicPromo(activePromo(campaigns));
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
  const featured = [...picks, ...bestSellers.filter((p) => p.images.length), ...newArrivals.filter((p) => p.images.length)];
  const cats = categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, image: c.image, count: c._count.products + c.children.reduce((sum, k) => sum + k._count.products, 0) }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero featured={featured} productCount={productCount} tagline={s.tagline} />
      <StoreGifts />

      <FestiveSpecial promo={promo} season={season ? { theme: season.theme, greeting: season.greeting } : null} />

      {/* Trust ticker */}
      <div className="border-b border-line py-5">
        <Marquee duration={38} gap="3rem">
          {TRUST.map(({ icon: Icon, t }) => (
            <span key={t} className="flex shrink-0 items-center gap-2.5 font-display text-[11.5px] font-semibold tracking-[0.22em] whitespace-nowrap text-navy/70 uppercase">
              <Icon size={15} strokeWidth={1.6} className="text-blue" />{t}
            </span>
          ))}
        </Marquee>
      </div>

      {topAds[0] && <section className="container-x pt-8" data-reveal><SponsoredBanner ad={topAds[0]} /></section>}

      <BentoCategories categories={cats} />
      <ProductRail eyebrow="Order today" title="Ready to order" href="/shop" products={picks} />
      <ProductRail eyebrow="Customers love these" title="Best sellers" href="/shop?sort=popular" products={bestSellers} />
      {midAds.length > 0 && (
        <section className={`container-x grid gap-4 py-6 ${midAds.length > 1 ? "md:grid-cols-2" : ""}`}>
          {midAds.map((a) => <div key={a.id} data-reveal><SponsoredBanner ad={a} size={midAds.length > 1 ? "card" : "wide"} /></div>)}
        </section>
      )}
      <RecentlyViewed />
      <DealOfTheDay deals={deals} fallback={picks} />
      <ScrollStory />

      {/* Promo banners */}
      <section className="container-x grid gap-4 py-8 md:grid-cols-2">
        <Link href="/category/gaming" data-reveal="left" data-spotlight="dark" className="kth-keep group relative isolate flex min-h-[300px] overflow-hidden rounded-[32px] bg-navy p-8 text-white sm:p-10">
          <div className="kth-aurora opacity-40" />
          <div className="relative z-10 max-w-[55%]">
            <p className="font-display text-[11px] font-bold tracking-[0.2em] text-[#6ee0ff] uppercase">Built in Benin City</p>
            <h3 className="h-display mt-3 text-3xl text-white sm:text-4xl">Custom gaming PCs</h3>
            <p className="mt-3 text-sm text-white/70">Assembled, tested and warrantied by our technicians.</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">Explore <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </div>
          <div className="absolute top-1/2 right-0 z-10 aspect-square w-[48%] -translate-y-1/2 transition duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:-rotate-3"><Image src="/products/desktop-gaming.svg" alt="" fill sizes="25vw" className="object-contain" /></div>
        </Link>
        <Link href="/shop?condition=UK_USED" data-reveal="right" data-spotlight="dark" className="group relative isolate flex min-h-[300px] overflow-hidden rounded-[32px] bg-gradient-to-br from-blue to-violet p-8 text-white sm:p-10">
          <div className="kth-grid-lines" />
          <div className="relative z-10 max-w-[55%]">
            <p className="font-display text-[11px] font-bold tracking-[0.2em] text-white/80 uppercase">Smart savings</p>
            <h3 className="h-display mt-3 text-3xl text-white sm:text-4xl">Quality UK-used laptops</h3>
            <p className="mt-3 text-sm text-white/80">Tested, cleaned and covered by a 6-month warranty.</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">Shop UK-used <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
          </div>
          <div className="absolute top-1/2 -right-4 z-10 aspect-square w-[54%] -translate-y-1/2 transition duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:rotate-2"><Image src="/products/laptop-silver.svg" alt="" fill sizes="25vw" className="object-contain" /></div>
        </Link>
      </section>

      {homeServices.length > 0 && (
        <section className="container-x py-10">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div><p className="eyebrow" data-reveal>Repairs, setup &amp; installation</p><h2 className="h-display mt-2 text-3xl sm:text-4xl" data-reveal>Our technicians, at your service.</h2></div>
            <Link href="/services" className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-blue sm:flex">All services <ArrowUpRight size={15} /></Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {homeServices.map((x, i) => (
              <li key={x.id} data-reveal style={{ "--i": i } as React.CSSProperties}>
                <Link href={`/services/book?service=${x.slug}`} data-spotlight className="card group flex h-full flex-col p-4 transition hover:border-blue/40 sm:p-5">
                  <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue to-violet text-white"><ServiceIcon name={x.icon} size={20} /></span>
                  <span className="mt-4 text-sm font-semibold text-navy group-hover:text-blue sm:text-[15px]">{x.name}</span>
                  <span className="mt-auto pt-2 text-xs font-bold text-blue">{servicePriceLabel(x)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/services" className="btn-outline mt-4 w-full sm:hidden">See all services</Link>
        </section>
      )}

      <ProductRail eyebrow="Limited time" title="Hot deals" href="/shop?sale=1" products={deals} />
      <AskAiBanner />
      <ProductRail eyebrow="Just landed" title="New arrivals" href="/shop?sort=newest" products={newArrivals} />

      {/* Brands */}
      {brands.length > 0 && (
        <section className="py-12">
          <p className="eyebrow mb-6 text-center" data-reveal>Brands we sell</p>
          <Marquee duration={50} gap="1rem">
            {brands.map((b) => (
              <Link key={b.id} href={`/shop?brand=${b.slug}`} className="shrink-0 rounded-full border border-line bg-white px-7 py-3.5 font-display text-lg font-extrabold tracking-tight whitespace-nowrap text-navy/50 transition hover:border-blue hover:text-blue">{b.name}</Link>
            ))}
          </Marquee>
        </section>
      )}

      {/* Closing call to action */}
      <section className="container-x pb-14">
        <div data-reveal="clip" className="kth-keep relative isolate overflow-hidden rounded-[36px] bg-navy-900 px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <div className="kth-aurora opacity-60" />
          <div className="kth-grid-lines" />
          <p className="eyebrow text-[#6ee0ff]">Visit the Haven</p>
          <h2 className="h-display mx-auto mt-4 max-w-3xl text-4xl text-white sm:text-6xl">Come see it. Touch it. <span className="kth-gradient-text">Take it home.</span></h2>
          <p className="mx-auto mt-5 max-w-xl text-white/65">Mission Road, beside Sam Standard Furnitures, Benin City. Or chat with us now and we&apos;ll deliver anywhere in Nigeria.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" data-magnetic className="btn btn-lg kth-shine relative bg-white text-navy hover:bg-white"><MessageCircle size={17} /> Chat on WhatsApp</a>
            <Link href="/contact" data-magnetic className="btn btn-lg glass relative text-white hover:bg-white/15"><MapPin size={17} /> Get directions</Link>
          </div>
        </div>
      </section>
    </>
  );
}
