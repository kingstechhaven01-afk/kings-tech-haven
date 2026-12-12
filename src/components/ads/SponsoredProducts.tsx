"use client";
import type { SponsoredProduct } from "@/lib/services/ads";
import { ProductCard } from "../product/ProductCard";
import { AdView } from "./AdView";

/** Paid product placements shown above the normal results, each clearly marked "Sponsored". */
export function SponsoredProducts({ items }: { items: SponsoredProduct[] }) {
  if (!items.length) return null;
  return (
    <div className="mb-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => (
          <AdView key={p.adId} id={p.adId} className="flex flex-col">
            <p className="mb-1.5 flex items-center gap-1.5 px-1 text-[10.5px] font-bold text-muted">
              <span className="rounded-full bg-amber-100 px-2 py-0.5 tracking-[0.08em] text-amber-800 uppercase">Sponsored</span><span className="truncate normal-case tracking-normal font-semibold">by {p.advertiser}</span>
            </p>
            <div className="flex-1" onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest("a")) navigator.sendBeacon?.(`/api/v1/ads/${p.adId}/click`);
            }}>
              <ProductCard p={p} />
            </div>
          </AdView>
        ))}
      </div>
      <div className="mt-6 h-px bg-line" />
    </div>
  );
}
