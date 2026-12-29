"use client";
import { createContext, useContext } from "react";
import { Gift } from "lucide-react";
import { qualifiesForPromo, type PublicPromo } from "@/lib/campaigns-shared";

const Ctx = createContext<PublicPromo | null>(null);

/** Shares the active gift promo with product cards (set once in the store layout). */
export function PromoProvider({ promo, children }: { promo: PublicPromo | null; children: React.ReactNode }) {
  return <Ctx.Provider value={promo}>{children}</Ctx.Provider>;
}

export const usePromo = () => useContext(Ctx);

/** Small gold "Free bag + mouse" badge for qualifying product cards. Outside a campaign it shows the standing gift instead. */
export function PromoBadge({ product, fallback = null }: { fallback?: React.ReactNode; product: { name: string; category?: { slug: string; parent?: { slug: string } | null } | null } }) {
  const promo = usePromo();
  if (!promo || !qualifiesForPromo(promo, product)) return <>{fallback}</>;
  return (
    <span className="kth-keep kth-gift-badge inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">
      <Gift size={11} strokeWidth={2.4} /> <span className="sm:hidden">Free gifts</span><span className="hidden sm:inline">{promo.badge}</span>
    </span>
  );
}
