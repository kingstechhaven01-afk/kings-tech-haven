import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted">
      <Link href="/" className="hover:text-blue">Home</Link>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight size={12} className="opacity-50" />
          {it.href ? <Link href={it.href} className="hover:text-blue">{it.label}</Link> : <span className="text-navy">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}
