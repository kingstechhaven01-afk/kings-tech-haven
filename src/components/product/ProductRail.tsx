import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProductCard as P } from "@/lib/services/catalog";
import { ProductCard } from "./ProductCard";
import { RailScroller } from "./RailScroller";

export function ProductRail({ title, href, products, eyebrow }: { title: string; href?: string; products: P[]; eyebrow?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-x py-10 sm:py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div data-reveal>
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h2 className="h-display text-3xl sm:text-5xl">{title}</h2>
        </div>
        {href && <Link href={href} data-reveal className="group flex shrink-0 items-center gap-1.5 text-sm font-bold text-blue">View all <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>}
      </div>
      <RailScroller>
        {products.slice(0, 12).map((p, i) => (
          <div key={p.id} data-reveal style={{ "--i": Math.min(i, 5) } as React.CSSProperties} className="w-[64%] shrink-0 sm:w-[38%] md:w-[30%] lg:w-[23%] xl:w-[19%]">
            <ProductCard p={p} />
          </div>
        ))}
      </RailScroller>
    </section>
  );
}
