"use client";
import { useRouter } from "next/navigation";
import { ClipboardCopy, Power } from "lucide-react";
import { CrudManager } from "@/components/admin/CrudManager";
import { AD_SLOTS, AD_SLOT_LABEL } from "@/lib/constants";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";

type R = {
  id: string; advertiser: string; slot: string; title: string; isActive: boolean; live: boolean; startsAt: string; endsAt: string; impressions: number; clicks: number;
  categorySlug: string; productName: string; image: string;
};

const ctr = (r: R) => (r.impressions ? `${((r.clicks / r.impressions) * 100).toFixed(1)}%` : "–");
const pretty = (d: string) => (d ? new Date(`${d}T12:00:00+01:00`).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : "");

export function AdsManager({ rows, products, categories }: { rows: (R & Record<string, unknown>)[]; products: { id: string; name: string }[]; categories: { slug: string; name: string }[] }) {
  const router = useRouter();
  const { toast } = useStore();
  const report = (r: R) =>
    [
      `King's Tech Haven: sponsored placement report`,
      `Advertiser: ${r.advertiser}`,
      `Placement: ${AD_SLOT_LABEL[r.slot]}${r.productName ? ` (${r.productName})` : ""}${r.categorySlug ? ` · ${categories.find((c) => c.slug === r.categorySlug)?.name ?? r.categorySlug}` : ""}`,
      `Period: ${r.startsAt ? pretty(r.startsAt) : "start"} to ${r.endsAt ? pretty(r.endsAt) : "today"}`,
      `Views: ${r.impressions.toLocaleString()}`,
      `Clicks: ${r.clicks.toLocaleString()}`,
      `Click rate: ${ctr(r)}`,
      `Thank you for advertising with King's Tech Haven.`,
    ].join("\n");
  return (
    <CrudManager noun="Sponsored ad" endpoint="/admin/ads" rows={rows}
      empty={{ advertiser: "", slot: "HOME_TOP", title: "", subtitle: "", cta: "", image: "", href: "", categorySlug: "", productId: "", startsAt: "", endsAt: "", isActive: true, priority: 0, amountPaid: "", notes: "" }}
      fields={[
        { key: "advertiser", label: "Advertiser (brand / company)", required: true, placeholder: "e.g. Oraimo Nigeria" },
        { key: "slot", label: "Where it shows", type: "select", options: AD_SLOTS.map((s) => ({ value: s, label: AD_SLOT_LABEL[s] })) },
        { key: "categorySlug", label: "Only on this category (optional)", type: "select", options: [{ value: "", label: "Everywhere this spot appears" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))], help: "For category banners and sponsored products." },
        { key: "title", label: "Headline", required: true, placeholder: "e.g. FreePods 4: 35 hours of music" },
        { key: "subtitle", label: "Short line under the headline (optional)" },
        { key: "cta", label: "Button text (optional)", placeholder: "e.g. Shop now" },
        { key: "href", label: "Link when tapped", placeholder: "/category/accessories or https://brand.com", help: "Not needed for sponsored products (they open the product page)." },
        { key: "productId", label: "Product to boost (sponsored product only)", type: "select", options: [{ value: "", label: "—" }, ...products.map((p) => ({ value: p.id, label: p.name }))] },
        { key: "image", label: "Banner photo", type: "image", wide: true, help: "Wide (landscape) photo works best. Text sits on the left, so keep the product on the right." },
        { key: "startsAt", label: "Start date (optional)", type: "date" },
        { key: "endsAt", label: "End date (optional)", type: "date", help: "The ad switches itself off after this day." },
        { key: "priority", label: "Priority", type: "number", help: "If two ads share a spot, the higher number shows." },
        { key: "amountPaid", label: "Amount paid (₦, private)", type: "number" },
        { key: "notes", label: "Private notes", type: "textarea", wide: true },
        { key: "isActive", label: "Switched on", type: "checkbox" },
      ]}
      columns={[
        { label: "Ad", render: (r) => { const x = r as unknown as R; return <span className="flex items-center gap-2.5">{x.image ? <img src={x.image} alt="" className="h-9 w-14 shrink-0 rounded-md object-cover" /> : <span className="h-9 w-14 shrink-0 rounded-md bg-navy" />}<span><span className="block font-semibold text-navy">{x.advertiser}</span><span className="line-clamp-1 text-xs text-muted">{x.productName || x.title}</span></span></span>; } },
        { label: "Spot", render: (r) => <span className="text-xs">{AD_SLOT_LABEL[(r as unknown as R).slot]}</span> },
        { label: "Dates", render: (r) => { const x = r as unknown as R; return <span className="text-xs">{x.startsAt || x.endsAt ? `${x.startsAt ? pretty(x.startsAt) : "Now"} → ${x.endsAt ? pretty(x.endsAt) : "no end"}` : "Always"}</span>; } },
        { label: "Views / clicks", render: (r) => { const x = r as unknown as R; return <span className="text-xs"><b className="text-navy">{x.impressions.toLocaleString()}</b> / <b className="text-navy">{x.clicks.toLocaleString()}</b> · {ctr(x)}</span>; } },
        { label: "Status", render: (r) => { const x = r as unknown as R; return x.live ? <span className="chip bg-emerald-50 text-emerald-700">Live</span> : <span className="chip bg-cloud text-muted">{x.isActive ? "Scheduled / ended" : "Off"}</span>; } },
      ]}
      rowActions={(r) => {
        const x = r as unknown as R;
        return (
          <>
            <button aria-label="Copy report for the brand" title="Copy report for the brand" className="grid size-9 place-items-center rounded-lg hover:bg-cloud" onClick={async () => {
              const text = report(x);
              try { await navigator.clipboard.writeText(text); toast({ title: "Report copied", body: "Paste it to the brand on WhatsApp.", tone: "success" }); }
              catch { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank"); }
            }}><ClipboardCopy size={15} /></button>
            <button aria-label={x.isActive ? "Switch off" : "Switch on"} title={x.isActive ? "Switch off" : "Switch on"} className={`grid size-9 place-items-center rounded-lg hover:bg-cloud ${x.isActive ? "text-emerald-600" : "text-muted"}`} onClick={async () => {
              await api(`/admin/ads/${x.id}`, { method: "PATCH", json: { isActive: !x.isActive } });
              router.refresh();
            }}><Power size={15} /></button>
          </>
        );
      }}
    />
  );
}
