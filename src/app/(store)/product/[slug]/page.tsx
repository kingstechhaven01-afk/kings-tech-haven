import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Crown, MapPin, MessageSquareReply, RotateCcw, ShieldCheck, ShieldPlus, Truck } from "lucide-react";
import Link from "next/link";
import { getService } from "@/lib/services/bookings";
import { getProductBySlug, getRelatedProducts } from "@/lib/services/catalog";
import { getSettings } from "@/lib/settings";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Gallery } from "@/components/product/Gallery";
import { BuyBox } from "@/components/product/BuyBox";
import { OrderOnWhatsApp } from "@/components/product/OrderOnWhatsApp";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { ReviewForm } from "@/components/product/ReviewForm";
import { ProductRail } from "@/components/product/ProductRail";
import { formatDate, formatStorage, parseSpecs } from "@/lib/format";
import { CONDITION_LABEL } from "@/lib/constants";
import { SITE } from "@/lib/site";
import { db } from "@/lib/db";
import { activePromo, getCampaigns, publicPromo, qualifiesForPromo } from "@/lib/campaigns";
import { PromoGiftNote } from "@/components/celebrations/FestiveSpecial";
import { getLoyaltySettings, parseImages, pointsFor } from "@/lib/services/loyalty";
import { formatNaira } from "@/lib/format";
import { RecentlyViewed, TrackView } from "@/components/product/RecentlyViewed";
import { ReviewPhotos } from "@/components/product/ReviewPhotos";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.price > 0 ? `${formatNaira(p.price)}. ` : ""}${p.shortDescription ?? p.description?.slice(0, 155) ?? p.name}`.slice(0, 158),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription ?? undefined, images: p.images[0] ? [p.images[0].url] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [related, s, zones, campaigns, loyalty] = await Promise.all([getRelatedProducts(p), getSettings(), db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 3 }), getCampaigns(), getLoyaltySettings()]);
  // Protection plan add-on for devices (not small accessories). Priced by device value when the shop confirms.
  const plan = p.price >= 40_000 ? await getService("device-protection-plan").catch(() => null) : null;
  const promo = publicPromo(activePromo(campaigns));
  const giftPromo = promo && qualifiesForPromo(promo, p) ? promo : null;
  const earn = p.price > 0 ? pointsFor(p.price, loyalty) : 0;
  const reviews = p.reviews.map((r) => ({ ...r, photos: parseImages(r.images) }));
  const allPhotos = reviews.flatMap((r) => r.photos).slice(0, 12);

  const specs: [string, string][] = [
    ["Brand", p.brand?.name ?? ""],
    ["Condition", CONDITION_LABEL[p.condition]],
    ["Processor", p.processor ?? ""],
    ["Memory (RAM)", p.ramGb ? `${p.ramGb}GB` : ""],
    ["Storage", formatStorage(p.storageGb)],
    ["Screen size", p.screenInches ? `${p.screenInches}"` : ""],
    ["Graphics", p.gpu ?? ""],
    ["Operating system", p.os ?? ""],
    ["Colour", p.color ?? ""],
    ...Object.entries(parseSpecs(p.specs)),
    ["SKU", p.sku],
    ["Warranty", p.warrantyMonths ? `${p.warrantyMonths} months` : "No warranty"],
  ].filter(([, v]) => !!v) as [string, string][];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    image: p.images.map((i) => (i.url.startsWith("http") ? i.url : `${SITE.url}${i.url}`)),
    description: p.shortDescription,
    brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
    // No price yet = no offer: search engines reject offers without a price.
    ...(p.price > 0 ? { offers: { "@type": "Offer", priceCurrency: "NGN", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${SITE.url}/product/${p.slug}`, itemCondition: p.condition === "NEW" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition" } } : {}),
    ...(p.ratingCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackView id={p.id} />
      <div className="container-x py-5">
        <Breadcrumbs items={[{ label: "Shop", href: "/shop" }, ...(p.category.parent ? [{ label: p.category.parent.name, href: `/category/${p.category.parent.slug}` }] : []), { label: p.category.name, href: `/category/${p.category.slug}` }, { label: p.name }]} />
      </div>

      <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-36 lg:self-start"><Gallery images={p.images} name={p.name} /></div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {p.brand && <span className="text-xs font-bold tracking-wider text-blue uppercase">{p.brand.name}</span>}
            {p.condition !== "NEW" && <span className="chip bg-amber-100 text-amber-800">{CONDITION_LABEL[p.condition]}</span>}
            {p.isBestSeller && <span className="chip">Best seller</span>}
          </div>
          <h1 className="h-display mt-3 text-3xl sm:text-[44px]">{p.name}</h1>
          {p.ratingCount > 0 && <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm"><Stars value={p.ratingAvg} size={15} /><span className="text-muted">{p.ratingAvg.toFixed(1)} · {p.ratingCount} reviews</span></a>}
          {p.shortDescription && <p className="mt-3 text-[15px] text-muted">{p.shortDescription}</p>}

          <div className="mt-5"><Price price={p.price} compareAt={p.compareAtPrice} size="lg" /></div>
          {earn > 0 && <a href="/rewards" className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet"><Crown size={13} /> Earn {earn.toLocaleString()} King Points ({formatNaira(earn * loyalty.pointValueNaira)}) with this purchase</a>}
          <p className={`mt-2 flex items-center gap-1.5 text-sm font-semibold ${p.stock > 3 ? "text-success" : p.stock > 0 ? "text-warning" : "text-danger"}`}>
            <span className="size-2 rounded-full bg-current" />{p.price <= 0 ? "Current price and availability need confirmation" : p.stock > 3 ? "In stock, ready to ship" : p.stock > 0 ? "Confirm availability on WhatsApp before paying" : "Out of stock. WhatsApp us to pre-order."}
          </p>
          {(p.category.slug === "laptops" || p.category.parent?.slug === "laptops") && <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><strong>Complimentary gifts:</strong> Free laptop bag and wireless mouse with every laptop purchase.</div>}
          {(p.category.slug === "smartphones" || p.category.parent?.slug === "smartphones") && <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><strong>Complimentary gifts:</strong> Free phone pouch and screen guard with every phone purchase.</div>}
          {giftPromo && <PromoGiftNote promo={giftPromo} />}

          <ul className="my-5 grid grid-cols-2 gap-2 text-[13px]">
            {[p.processor, p.ramGb && `${p.ramGb}GB RAM`, formatStorage(p.storageGb) && `${formatStorage(p.storageGb)} storage`, p.screenInches && `${p.screenInches}" display`].filter(Boolean).map((x) => (
              <li key={String(x)} className="rounded-xl border border-line bg-cloud/60 px-3 py-2 font-medium text-navy">{x}</li>
            ))}
          </ul>

          <BuyBox p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, stock: p.stock, image: p.images[0]?.url ?? null }} />
          <OrderOnWhatsApp whatsapp={s.whatsapp} name={p.name} price={p.price} slug={p.slug} className="mt-3" />
          {plan && (
            <Link href={`/services/book?service=${plan.slug}&device=${encodeURIComponent(p.name)}`} className="group mt-3 flex items-center gap-3 rounded-[20px] border border-violet/20 bg-violet-50 p-3.5 transition hover:border-violet/40">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue to-violet text-white"><ShieldPlus size={19} /></span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-semibold text-navy">Protect it for 12 months</span>
                <span className="block text-xs text-muted">Covers cracked screens and spills. Priced by device value; add within 7 days of buying.</span>
              </span>
              <ArrowUpRight size={17} className="shrink-0 text-violet transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}

          <div className="mt-6 divide-y divide-line rounded-[24px] border border-line">
            <div className="flex gap-3 p-4"><Truck size={20} className="shrink-0 text-blue" /><div className="text-sm"><p className="font-semibold text-navy">Delivery</p><p className="text-muted">{zones.map((z) => `${z.name}: ${z.etaText}`).join(" · ")}. Fee depends on your location and shows at checkout.</p></div></div>
            <div className="flex gap-3 p-4"><MapPin size={20} className="shrink-0 text-blue" /><div className="text-sm"><p className="font-semibold text-navy">Free store pickup</p><p className="text-muted">{s.address}</p></div></div>
            <div className="flex gap-3 p-4"><ShieldCheck size={20} className="shrink-0 text-blue" /><div className="text-sm"><p className="font-semibold text-navy">{p.warrantyMonths ? `${p.warrantyMonths}-month warranty` : "Warranty"}</p><p className="text-muted">{p.warrantyNote ?? (p.condition === "NEW" ? "Covers manufacturing faults. Keep your receipt." : "King's Tech Haven warranty on tested UK-used devices.")}</p></div></div>
            <div className="flex gap-3 p-4"><RotateCcw size={20} className="shrink-0 text-blue" /><div className="text-sm"><p className="font-semibold text-navy">7-day return on faulty items</p><p className="text-muted"><a href="/warranty-returns" className="text-blue">Read our warranty &amp; returns policy</a></p></div></div>
            <div className="flex gap-3 p-4"><BadgeCheck size={20} className="shrink-0 text-blue" /><div className="text-sm"><p className="font-semibold text-navy">100% genuine</p><p className="text-muted">Every device is inspected before it leaves our store.</p></div></div>
          </div>
        </div>
      </div>

      <div className="container-x mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <section>
          <h2 className="h-display mb-5 text-3xl" data-reveal>Overview</h2>
          <div className="prose-kth whitespace-pre-line">{p.description}</div>
        </section>
        <section>
          <h2 className="h-display mb-5 text-3xl" data-reveal>Specifications</h2>
          <dl className="overflow-hidden rounded-2xl border border-line">
            {specs.map(([k, v], i) => (
              <div key={k} className={`grid grid-cols-[42%_1fr] gap-3 px-4 py-3 text-sm ${i % 2 ? "bg-white" : "bg-cloud/60"}`}><dt className="text-muted">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>
            ))}
          </dl>
        </section>
      </div>

      <section id="reviews" className="container-x mt-12 grid scroll-mt-40 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div>
          <h2 className="h-display text-3xl">Customer reviews</h2>
          {p.ratingCount > 0 && <div className="mt-3 flex items-center gap-3"><span className="font-display text-4xl font-extrabold text-navy">{p.ratingAvg.toFixed(1)}</span><div><Stars value={p.ratingAvg} size={16} /><p className="text-xs text-muted">Based on {p.ratingCount} ratings</p></div></div>}
          {allPhotos.length > 0 && <div className="mt-5"><p className="mb-2 text-xs font-bold tracking-wide text-muted uppercase">Photos from customers</p><ReviewPhotos photos={allPhotos} size={64} /></div>}
          <div className="mt-5"><ReviewForm slug={p.slug} reviewPoints={loyalty.enabled ? loyalty.reviewPoints : 0} photoPoints={loyalty.enabled ? loyalty.photoReviewPoints : 0} /></div>
        </div>
        <ul className="space-y-3">
          {reviews.length === 0 && <li className="text-sm text-muted">No written reviews yet. Be the first!</li>}
          {reviews.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex items-center justify-between gap-2"><Stars value={r.rating} size={14} /><span className="text-xs text-muted">{formatDate(r.createdAt)}</span></div>
              {r.title && <p className="mt-2 font-semibold text-navy">{r.title}</p>}
              <p className="mt-1 text-sm text-ink">{r.body}</p>
              {r.photos.length > 0 && <div className="mt-3"><ReviewPhotos photos={r.photos} /></div>}
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">{r.name}{r.isVerifiedBuyer && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700"><BadgeCheck size={12} /> Verified buyer</span>}</p>
              {r.adminReply && <div className="mt-3 rounded-xl bg-cloud px-4 py-3 text-sm"><p className="flex items-center gap-1.5 text-xs font-bold text-navy"><MessageSquareReply size={13} className="text-blue" /> King&apos;s Tech Haven replied</p><p className="mt-1 text-ink">{r.adminReply}</p></div>}
            </li>
          ))}
        </ul>
      </section>

      <ProductRail eyebrow="You may also like" title="Related products" href={`/category/${p.category.slug}`} products={related} />
      <RecentlyViewed excludeId={p.id} />
    </>
  );
}
