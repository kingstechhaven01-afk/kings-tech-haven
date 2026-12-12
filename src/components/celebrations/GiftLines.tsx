import { Gift } from "lucide-react";

/** Free promo gifts shown in the cart and checkout summary. */
export function GiftLines({ gifts }: { gifts?: { name: string; quantity: number; promo: string; image?: string }[] }) {
  if (!gifts?.length) return null;
  return (
    <ul className="kth-keep kth-gift-note mt-4 space-y-1.5 rounded-2xl p-3.5 text-[13px] text-white">
      <li className="flex items-center gap-2 font-display text-[11px] font-bold tracking-[0.18em] text-[#f3d27a] uppercase"><Gift size={14} /> {gifts[0].promo}: free gifts</li>
      {gifts.map((g) => (
        <li key={g.name} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2">{/* eslint-disable-next-line @next/next/no-img-element */}{g.image && <img src={g.image} alt="" className="size-9 rounded-lg bg-white object-contain p-0.5" />}{g.name}{g.quantity > 1 ? ` × ${g.quantity}` : ""}</span><span className="font-semibold text-[#f3d27a]">FREE</span></li>
      ))}
    </ul>
  );
}
