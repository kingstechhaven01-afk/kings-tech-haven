"use client";
import { CrudManager } from "@/components/admin/CrudManager";
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_LABEL } from "@/lib/constants";
import { formatNaira } from "@/lib/format";
import { SERVICE_ICONS, ServiceIcon } from "@/components/services/ServiceIcon";

type R = { id: string; name: string; slug: string; category: string; priceType: string; price: number | string; duration: string; icon: string; isActive: boolean; isFeatured: boolean; bookings: number; depositAmount: number };

const priceText = (r: R) => (r.priceType === "QUOTE" || !r.price ? "Free quote" : `${r.priceType === "FROM" ? "From " : ""}${formatNaira(Number(r.price))}`);

export function ServicesManager({ rows }: { rows: (R & Record<string, unknown>)[] }) {
  return (
    <CrudManager noun="Service" endpoint="/admin/services" rows={rows}
      empty={{ name: "", category: "REPAIR", summary: "", description: "", priceType: "FROM", price: "", duration: "", icon: "wrench", image: "", depositAmount: 0, isActive: true, isFeatured: false, sortOrder: rows.length }}
      fields={[
        { key: "name", label: "Service name", required: true },
        { key: "category", label: "Type", type: "select", options: SERVICE_CATEGORIES.map((c) => ({ value: c, label: SERVICE_CATEGORY_LABEL[c] })) },
        { key: "icon", label: "Icon", type: "select", options: Object.entries(SERVICE_ICONS).map(([value, v]) => ({ value, label: v.label })) },
        { key: "priceType", label: "Price shown as", type: "select", options: [{ value: "FROM", label: "From ₦… (starting price)" }, { value: "FIXED", label: "Fixed price" }, { value: "QUOTE", label: "Ask for a quote" }] },
        { key: "price", label: "Price (₦)", type: "number", placeholder: "e.g. 15000", help: "Leave empty for 'Ask for a quote'." },
        { key: "duration", label: "How long it takes", placeholder: "e.g. Same day" },
        { key: "summary", label: "One-line summary (shown on the card)", type: "textarea", required: true, wide: true },
        { key: "description", label: "More details (optional)", type: "textarea", wide: true },
        { key: "image", label: "Photo (optional)", type: "image", wide: true, help: "A wide photo of your workshop or the work. Without one, the icon is shown." },
        { key: "depositAmount", label: "Online deposit (₦, optional)", type: "number", help: "Only used once Paystack/Flutterwave keys are added. 0 = no deposit." },
        { key: "sortOrder", label: "Order on the page", type: "number", help: "Smaller numbers show first." },
        { key: "isFeatured", label: "Feature at the top of /services and on the home page", type: "checkbox" },
        { key: "isActive", label: "Show on the website", type: "checkbox" },
      ]}
      columns={[
        { label: "Service", render: (r) => { const x = r as unknown as R; return <span className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue"><ServiceIcon name={x.icon} size={16} /></span><span><span className="block font-semibold text-navy">{x.name}</span><span className="text-xs text-muted">{SERVICE_CATEGORY_LABEL[x.category]}{x.duration ? ` · ${x.duration}` : ""}</span></span></span>; } },
        { label: "Price", render: (r) => priceText(r as unknown as R) },
        { label: "Bookings", render: (r) => (r as unknown as R).bookings },
        { label: "Status", render: (r) => { const x = r as unknown as R; return <span className="flex gap-1">{x.isActive ? <span className="chip">Live</span> : <span className="chip bg-cloud text-muted">Hidden</span>}{x.isFeatured && <span className="chip bg-violet-50 text-violet">Featured</span>}</span>; } },
      ]}
    />
  );
}
