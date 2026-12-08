import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { ProductCard } from "./ProductCard";

export function ProductRail({ title, href, products, eyebrow }: { title: string; href?: string; products: P[]; eyebrow?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-x py-8 sm:py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
          <h2 className="h-section">{title}</h2>
        </div>
        {href && <Link href={href} className="flex items-center gap-1 text-xs font-bold tracking-wide text-blue uppercase hover:gap-2 transition-all">View all <ArrowRight size={14} /></Link>}
      </div>
      <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
        {products.slice(0, 10).map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-auto">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
