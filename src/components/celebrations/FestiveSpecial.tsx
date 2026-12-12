import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Gift, Mouse, Sparkles } from "lucide-react";
import { giftPhrase, prettyDate, type PublicPromo } from "@/lib/campaigns-shared";

/** Home page banner for the seasonal gift promo (e.g. December Special), with the season greeting. */
export function FestiveSpecial({ promo, season }: { promo: PublicPromo | null; season: { theme: string; greeting: string } | null }) {
  if (!promo && !season) return null;
  const icon = (g: string) => (/bag|case|sleeve/i.test(g) ? Briefcase : /mouse/i.test(g) ? Mouse : Gift);
  return (
    <section className="container-x pt-8 pb-2">
      <div data-reveal="clip" className="kth-keep kth-festive-card relative isolate overflow-hidden rounded-[32px] px-6 py-10 text-white sm:px-12 sm:py-14">
        <div className="kth-festive-glow" aria-hidden />
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.25fr_1fr]">
          <div>
            <p className="flex items-center gap-2 font-display text-[11px] font-bold tracking-[0.28em] text-[#f3d27a] uppercase">
              <Sparkles size={14} /> {promo ? `${promo.title} · until ${prettyDate(promo.end)}` : season?.greeting}
            </p>
            {promo ? (
              <>
                <h2 className="h-display mt-4 text-3xl leading-[1.05] text-white sm:text-5xl">Buy any laptop.<br /><span className="kth-gold-text">Get {giftPhrase(promo.gifts).replace(/^a free /, "a free ")}.</span></h2>
                <p className="mt-4 max-w-lg text-[15px] text-white/70">Every laptop ordered this season comes with {giftPhrase(promo.gifts)}, packed with your order at no extra cost. {season?.greeting ? `${season.greeting}.` : ""}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/category/laptops" data-magnetic className="btn btn-lg bg-white text-navy hover:bg-white">Shop laptops <ArrowUpRight size={17} /></Link>
                  <Link href="/shop?q=gaming%20laptop" className="btn btn-lg border border-white/20 text-white hover:bg-white/10">Gaming laptops</Link>
                </div>
              </>
            ) : (
              <h2 className="h-display mt-4 text-3xl text-white sm:text-5xl">{season?.greeting}</h2>
            )}
          </div>
          {promo && (
            <div className="relative mx-auto aspect-[4/3] w-full max-w-sm">
              <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(243_210_122/.28),transparent)]" />
              <Image src="/products/laptop-silver.svg" alt="" fill sizes="(max-width: 768px) 80vw, 30vw" className="kth-float object-contain p-6" />
              <div className="absolute right-0 bottom-0 left-0 flex justify-center gap-3">
                {promo.gifts.slice(0, 3).map((g) => {
                  const Icon = icon(g);
                  return (
                    <span key={g} className="flex items-center gap-2 rounded-full border border-[#f3d27a]/35 bg-navy-900/70 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur">
                      <Icon size={15} className="text-[#f3d27a]" /> Free {g.toLowerCase()}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Gift box on a qualifying product page. */
export function PromoGiftNote({ promo }: { promo: PublicPromo }) {
  return (
    <div className="kth-keep kth-gift-note mt-4 flex items-start gap-3 rounded-2xl p-4 text-white">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-[#f3d27a]"><Gift size={20} /></span>
      <div className="text-sm">
        <p className="font-display font-bold tracking-wide">{promo.title}: {giftPhrase(promo.gifts)} included</p>
        <p className="text-white/70">Added to your order automatically at ₦0. Offer ends {prettyDate(promo.end)}.</p>
      </div>
    </div>
  );
}
