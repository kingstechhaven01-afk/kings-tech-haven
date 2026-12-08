"use client";
import { CrudManager } from "@/components/admin/CrudManager";
import { formatNaira } from "@/lib/format";

type R = { id: string; name: string; states: string; cityMatch: string; fee: number; etaText: string; freeAbove: number | null; sortOrder: number; isActive: boolean };

export function ZonesManager({ rows }: { rows: R[] }) {
  return (
    <CrudManager noun="Delivery zone" endpoint="/admin/delivery-zones" rows={rows}
      empty={{ name: "", states: "", cityMatch: "", fee: 0, etaText: "2–4 working days", freeAbove: "", sortOrder: rows.length + 1, isActive: true }}
      fields={[
        { key: "name", label: "Zone name", required: true, placeholder: "e.g. Lagos & Abuja" },
        { key: "states", label: "States (comma-separated)", required: true, placeholder: "Lagos,Ogun or * for everywhere else", help: "Use exact state names, e.g. 'FCT - Abuja'." },
        { key: "cityMatch", label: "Only these cities/areas (optional)", placeholder: "benin,ugbowo,uselu", help: "Words matched inside the customer's city." },
        { key: "fee", label: "Delivery fee (₦)", type: "number", required: true },
        { key: "etaText", label: "Delivery time shown", required: true },
        { key: "freeAbove", label: "Free delivery above (₦)", type: "number", help: "Optional" },
        { key: "sortOrder", label: "Order", type: "number" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { label: "Zone", render: (r) => <span className="font-semibold text-navy">{(r as R).name}</span> },
        { label: "Covers", render: (r) => <span className="text-xs">{(r as R).states === "*" ? "All other states" : (r as R).states}{(r as R).cityMatch && <><br /><span className="text-muted">Cities: {(r as R).cityMatch}</span></>}</span> },
        { label: "Fee", render: (r) => <span className="font-semibold">{formatNaira((r as R).fee)}</span> },
        { label: "Free above", render: (r) => ((r as R).freeAbove ? formatNaira((r as R).freeAbove!) : "—") },
        { label: "Time", render: (r) => <span className="text-xs">{(r as R).etaText}</span> },
        { label: "Status", render: (r) => ((r as R).isActive ? "Active" : "Off") },
      ]}
    />
  );
}
