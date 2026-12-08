"use client";
import { CrudManager } from "@/components/admin/CrudManager";

type R = { id: string; name: string; slug: string; logo: string; count: number };

export function BrandsManager({ rows }: { rows: R[] }) {
  return (
    <CrudManager noun="Brand" endpoint="/admin/brands" rows={rows} empty={{ name: "", logo: "" }}
      fields={[{ key: "name", label: "Brand name", required: true }, { key: "logo", label: "Logo URL (optional)" }]}
      columns={[{ label: "Brand", render: (r) => <span className="font-semibold text-navy">{(r as R).name}</span> }, { label: "Slug", render: (r) => <code className="text-xs">{(r as R).slug}</code> }, { label: "Products", render: (r) => (r as R).count }]}
    />
  );
}
