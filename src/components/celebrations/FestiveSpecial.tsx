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
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative aspect-[5/4]">
                <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgb(243_210_122/.3),transparent)]" />
                <Image src="/products/laptop-silver.svg" alt="Laptop" fill sizes="(max-width: 768px) 80vw, 30vw" className="object-contain p-[14%] pb-[22%]" />
                {promo.gifts.slice(0, 2).map((g, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={g} src={promo.giftImages[i]} alt={`Free ${g.toLowerCase()}`} className={`kth-float absolute bottom-[2%] w-[40%] drop-shadow-[0_18px_24px_rgb(0_0_0/.45)] ${i === 0 ? "left-[-2%]" : "right-[-2%] w-[30%]"}`} style={{ "--dur": `${6 + i}s`, "--delay": `${-i * 1.5}s`, "--r": i === 0 ? "-6deg" : "8deg" } as React.CSSProperties} />
                ))}
                <span className="absolute top-[4%] right-[4%] rotate-6 rounded-full bg-gradient-to-br from-[#fff3cf] via-[#f3d27a] to-[#c9a24a] px-3.5 py-1.5 font-display text-[12px] font-extrabold tracking-wider text-navy-900 uppercase shadow-lg">Free</span>
              </div>
              <div className="mt-3 flex justify-center gap-2.5">
                {promo.gifts.slice(0, 3).map((g, i) => {
                  const Icon = icon(g);
                  return (
                    <span key={g} className="flex items-center gap-2 rounded-full border border-[#f3d27a]/35 bg-navy-900/70 py-1.5 pr-3.5 pl-1.5 text-xs font-semibold text-white backdrop-blur">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {promo.giftImages[i] ? <img src={promo.giftImages[i]} alt="" className="size-7 rounded-full bg-white/90 object-contain p-0.5" /> : <Icon size={15} className="text-[#f3d27a]" />} Free {g.toLowerCase()}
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
    <div className="kth-keep kth-gift-note mt-4 flex items-center gap-3 rounded-2xl p-3.5 text-white">
      <span className="flex shrink-0 -space-x-3">
        {promo.gifts.slice(0, 3).map((g, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={g} src={promo.giftImages[i]} alt={`Free ${g.toLowerCase()}`} className="size-14 rounded-2xl bg-white object-contain p-1 ring-2 ring-[#f3d27a]/50" />
        ))}
      </span>
      <div className="text-sm">
        <p className="font-display font-bold tracking-wide"><Gift size={14} className="mr-1 inline text-[#f3d27a]" />{promo.title}: {giftPhrase(promo.gifts)} included</p>
        <p className="text-white/70">Added to your order automatically at ₦0. Offer ends {prettyDate(promo.end)}.</p>
      </div>
    </div>
  );
}
