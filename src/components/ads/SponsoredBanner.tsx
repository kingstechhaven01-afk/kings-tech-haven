import { ArrowUpRight } from "lucide-react";
import type { PublicAd } from "@/lib/services/ads";
import { AdView } from "./AdView";

export function SponsoredLabel({ className = "" }: { className?: string }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] uppercase ${className}`}>Sponsored</span>;
}

/** A brand's paid banner. Always marked "Sponsored"; the link goes through the click counter. */
export function SponsoredBanner({ ad, size = "wide" }: { ad: PublicAd; size?: "wide" | "card" | "slim" }) {
  const h = size === "wide" ? "min-h-[220px] sm:min-h-[300px]" : size === "slim" ? "min-h-[150px] sm:min-h-[170px]" : "min-h-[260px]";
  return (
    <AdView id={ad.id} className="h-full">
      <a href={ad.href} rel="sponsored noopener" target={ad.external ? "_blank" : undefined} data-spotlight="dark"
        className={`kth-keep group relative isolate flex h-full overflow-hidden rounded-[28px] bg-navy text-white sm:rounded-[32px] ${h}`}
        aria-label={`Sponsored by ${ad.advertiser}: ${ad.title}`}>
        {ad.image ? (
          <>
            <img src={ad.image} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/55 to-transparent" />
          </>
        ) : (
          <><div className="kth-aurora -z-10 opacity-50" /><div className="kth-grid-lines -z-10" /></>
        )}
        <SponsoredLabel className="glass absolute top-4 right-4 text-white/90" />
        <div className={`relative flex flex-col justify-end p-6 sm:p-9 ${size === "wide" ? "max-w-xl" : "max-w-md"}`}>
          <p className="font-display text-[11px] font-bold tracking-[0.2em] text-[#6ee0ff] uppercase">{ad.advertiser}</p>
          <h3 className={`h-display mt-2 text-white ${size === "wide" ? "text-3xl sm:text-5xl" : size === "slim" ? "text-2xl" : "text-3xl"}`}>{ad.title}</h3>
          {ad.subtitle && <p className="mt-2 text-sm text-white/75 sm:text-[15px]">{ad.subtitle}</p>}
          <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy">{ad.cta || "Learn more"} <ArrowUpRight size={15} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
        </div>
      </a>
    </AdView>
  );
}
