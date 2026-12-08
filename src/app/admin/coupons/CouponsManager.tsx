"use client";
import { CrudManager } from "@/components/admin/CrudManager";
import { formatDate, formatNaira } from "@/lib/format";

type R = { id: string; code: string; description: string; type: string; value: number; minSubtotal: number; maxDiscount: number | null; usageLimit: number | null; usedCount: number; startsAt: string; endsAt: string; isActive: boolean };

export function CouponsManager({ rows }: { rows: R[] }) {
  return (
    <CrudManager noun="Promo code" endpoint="/admin/coupons" rows={rows}
      empty={{ code: "", description: "", type: "PERCENT", value: 5, minSubtotal: 0, maxDiscount: "", usageLimit: "", startsAt: "", endsAt: "", isActive: true }}
      fields={[
        { key: "code", label: "Code", required: true, placeholder: "e.g. XMAS10" },
        { key: "type", label: "Type", type: "select", options: [{ value: "PERCENT", label: "Percentage off" }, { value: "FIXED", label: "Fixed amount off (₦)" }] },
        { key: "value", label: "Value", type: "number", required: true, help: "Percent (e.g. 10) or Naira amount" },
        { key: "minSubtotal", label: "Minimum order (₦)", type: "number" },
        { key: "maxDiscount", label: "Maximum discount (₦)", type: "number", help: "Optional cap for % codes" },
        { key: "usageLimit", label: "Total uses allowed", type: "number", help: "Leave blank for unlimited" },
        { key: "startsAt", label: "Starts", type: "date" },
        { key: "endsAt", label: "Ends", type: "date" },
        { key: "isActive", label: "Active", type: "checkbox" },
        { key: "description", label: "Internal description", wide: true },
      ]}
      columns={[
        { label: "Code", render: (r) => <span className="font-display font-extrabold text-navy">{(r as R).code}</span> },
        { label: "Discount", render: (r) => { const c = r as R; return c.type === "PERCENT" ? `${c.value}%${c.maxDiscount ? ` (max ${formatNaira(c.maxDiscount)})` : ""}` : formatNaira(c.value); } },
        { label: "Min order", render: (r) => formatNaira((r as R).minSubtotal) },
        { label: "Used", render: (r) => `${(r as R).usedCount}${(r as R).usageLimit ? ` / ${(r as R).usageLimit}` : ""}` },
        { label: "Valid", render: (r) => { const c = r as R; return <span className="text-xs">{c.startsAt ? formatDate(c.startsAt) : "Now"} → {c.endsAt ? formatDate(c.endsAt) : "No end"}</span>; } },
        { label: "Status", render: (r) => <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${(r as R).isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{(r as R).isActive ? "Active" : "Off"}</span> },
      ]}
    />
  );
}
