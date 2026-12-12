import { BarChart3, Eye, Mail, Megaphone, MessageCircle, MousePointerClick, Target } from "lucide-react";
import { getRateCard } from "@/lib/services/ads";
import { getSettings } from "@/lib/settings";
import { AdvertiseForm } from "@/components/ads/AdvertiseForm";

export const revalidate = 300;
export const metadata = { title: "Advertise with us", description: "Feature your brand on King's Tech Haven: home page banners, category banners and sponsored products seen by tech buyers in Nigeria." };

const WHY = [
  { i: Target, t: "Buyers, not browsers", b: "People on our site are shopping for laptops, phones and accessories right now." },
  { i: Eye, t: "Premium placement", b: "Your banner sits inside a clean, premium store, never next to spammy ads." },
  { i: BarChart3, t: "Honest results", b: "We share how many people saw your placement and how many clicked through." },
];

export default async function AdvertisePage() {
  const [card, s] = await Promise.all([getRateCard(), getSettings()]);
  const wa = `https://wa.me/${s.whatsapp}?text=${encodeURIComponent("Hello King's Tech Haven, I'd like to advertise my brand on your website.")}`;
  return (
    <>
      <section className="kth-keep relative isolate overflow-hidden bg-navy py-16 text-white sm:py-24">
        <div className="kth-aurora opacity-50" />
        <div className="kth-grid-lines" />
        <div className="container-x relative z-10 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-blue to-violet"><Megaphone size={28} /></span>
          <p className="mt-6 font-display text-[11px] font-bold tracking-[0.3em] text-[#6ee0ff] uppercase">Advertise with King&apos;s Tech Haven</p>
          <h1 className="h-display mx-auto mt-3 max-w-3xl text-4xl text-white sm:text-6xl">Put your brand where tech buyers <span className="kth-gradient-text">decide.</span></h1>
          <p className="mx-auto mt-4 max-w-xl text-white/75">{card.intro}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={wa} target="_blank" rel="noopener" className="btn btn-lg bg-white text-navy hover:bg-white"><MessageCircle size={17} /> WhatsApp us</a>
            <a href={`mailto:${s.email}?subject=${encodeURIComponent("Advertising on King's Tech Haven")}`} className="btn btn-lg glass text-white hover:bg-white/15"><Mail size={17} /> Email us</a>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-4 py-12 sm:grid-cols-3">
        {WHY.map(({ i: I, t, b }, k) => (
          <div key={t} data-reveal style={{ "--i": k } as React.CSSProperties} className="card p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue"><I size={20} /></span>
            <h2 className="mt-4 text-lg font-extrabold">{t}</h2>
            <p className="mt-2 text-sm text-muted">{b}</p>
          </div>
        ))}
      </section>

      <section className="container-x pb-4">
        <p className="eyebrow">Rate card</p>
        <h2 className="h-section mt-1">Placements &amp; prices</h2>
        <div className="mt-5 overflow-hidden rounded-[24px] border border-line bg-white">
          <ul className="divide-y divide-line">
            {card.rows.map((r) => (
              <li key={r.slot} className="grid gap-1 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
                <div><p className="font-semibold text-navy">{r.slot}</p>{r.note && <p className="mt-0.5 text-sm text-muted">{r.note}</p>}</div>
                <p className="font-display text-lg font-extrabold text-navy sm:text-right">{r.price}<span className="ml-1 text-xs font-semibold text-muted">{r.period}</span></p>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-muted"><MousePointerClick size={14} /> Every placement is clearly labelled &ldquo;Sponsored&rdquo;. We only accept genuine products and trusted brands.</p>
      </section>

      <section className="container-x grid gap-8 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow">Get started</p>
          <h2 className="h-display mt-2 text-3xl sm:text-4xl">Tell us about your brand.</h2>
          <p className="mt-3 text-muted">Send your details and we&apos;ll reply with available dates and a package that fits your budget. Distributors, brands, banks, fintechs and local businesses are welcome.</p>
        </div>
        <AdvertiseForm options={card.rows.map((r) => r.slot)} />
      </section>
    </>
  );
}
