"use client";
import { CrudManager } from "@/components/admin/CrudManager";

type R = { id: string; name: string; slug: string; description: string; image: string; parentId: string; sortOrder: number; isActive: boolean; count: number; parentName: string };

export function CategoriesManager({ rows }: { rows: R[] }) {
  return (
    <CrudManager
      noun="Category"
      endpoint="/admin/categories"
      rows={rows}
      empty={{ name: "", slug: "", description: "", image: "", parentId: "", sortOrder: 0, isActive: true }}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "URL slug", placeholder: "auto from name" },
        { key: "parentId", label: "Parent category", type: "select", options: [{ value: "", label: "None (top level)" }, ...rows.filter((r) => !r.parentId).map((r) => ({ value: r.id, label: r.name }))] },
        { key: "image", label: "Image URL", placeholder: "/products/laptop-silver.svg", help: "Upload via a product first, then paste its image URL." },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Visible in store", type: "checkbox" },
        { key: "description", label: "Description", type: "textarea", wide: true },
      ]}
      columns={[
        { label: "Name", render: (r) => <span className="font-semibold text-navy">{(r as R).parentName && <span className="text-muted">{(r as R).parentName} › </span>}{(r as R).name}</span> },
        { label: "Slug", render: (r) => <code className="text-xs">/category/{(r as R).slug}</code> },
        { label: "Products", render: (r) => (r as R).count },
        { label: "Order", render: (r) => (r as R).sortOrder },
        { label: "Status", render: (r) => ((r as R).isActive ? "Visible" : "Hidden") },
      ]}
    />
  );
}
