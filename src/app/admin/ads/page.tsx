import { db } from "@/lib/db";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { getRateCard } from "@/lib/services/ads";
import { AdsManager } from "./AdsManager";
import { RateCardEditor } from "./RateCardEditor";

export const metadata = { title: "Sponsored ads" };
export const dynamic = "force-dynamic";

/** Whole-day dates in Lagos time for the form (the database keeps exact times). */
const day = (d: Date | null) => (d ? new Date(d.getTime() + 60 * 60_000).toISOString().slice(0, 10) : "");

export default async function Ads() {
  const [ads, products, categories, card] = await Promise.all([
    db.adPlacement.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "desc" }] }),
    db.product.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.category.findMany({ where: { isActive: true }, select: { slug: true, name: true }, orderBy: { name: "asc" } }),
    getRateCard(),
  ]);
  const now = Date.now();
  const rows = ads.map((a) => ({
    ...a,
    startsAt: day(a.startsAt), endsAt: day(a.endsAt), subtitle: a.subtitle ?? "", cta: a.cta ?? "", image: a.image ?? "", href: a.href ?? "", categorySlug: a.categorySlug ?? "", productId: a.productId ?? "",
    amountPaid: a.amountPaid ?? "", notes: a.notes ?? "", createdAt: a.createdAt.toISOString(), updatedAt: a.updatedAt.toISOString(),
    live: a.isActive && (!a.startsAt || a.startsAt.getTime() <= now) && (!a.endsAt || a.endsAt.getTime() >= now),
    productName: products.find((p) => p.id === a.productId)?.name ?? "",
  }));
  const totals = ads.reduce((t, a) => ({ views: t.views + a.impressions, clicks: t.clicks + a.clicks, earned: t.earned + (a.amountPaid ?? 0) }), { views: 0, clicks: 0, earned: 0 });
  return (
    <>
      <AdminTitle title="Sponsored ads" subtitle="Sell banner space and boosted products to brands. Everything shows a clear 'Sponsored' label. Views and clicks are counted for your reports." />
      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Live placements", rows.filter((r) => r.live).length.toLocaleString()], ["Views (all ads)", totals.views.toLocaleString()], ["Clicks (all ads)", totals.clicks.toLocaleString()], ["Recorded ad income", `₦${totals.earned.toLocaleString()}`]].map(([l, v]) => (
          <li key={l} className="rounded-2xl border border-line bg-white p-4"><p className="font-display text-xl font-extrabold text-navy">{v}</p><p className="text-xs text-muted">{l}</p></li>
        ))}
      </ul>
      <AdsManager rows={rows} products={products} categories={categories} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <RateCardEditor initial={card} />
        <Panel title="How to sell a placement">
          <ol className="list-decimal space-y-2 p-5 pl-9 text-sm text-ink">
            <li>Share your <a href="/advertise" target="_blank" className="font-semibold text-blue">Advertise with us</a> page with brand reps and distributors (HP, Oraimo, Samsung, Infinix, banks, fintechs…).</li>
            <li>Agree the price and dates. Ask them for a wide photo (landscape, at least 1600px) and the link they want.</li>
            <li>Tap <b>Add sponsored ad</b>, choose the spot, upload the photo, set start and end dates.</li>
            <li>After the campaign, tap the <b>report</b> button on the ad and paste it to the brand on WhatsApp.</li>
          </ol>
          <p className="border-t border-line px-5 py-3 text-xs text-muted">Enquiries from the Advertise page arrive in Messages and on your phone.</p>
        </Panel>
      </div>
    </>
  );
}
