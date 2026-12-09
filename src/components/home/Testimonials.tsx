import { Quote } from "lucide-react";
import { Stars } from "../ui/Stars";
import { Marquee } from "../motion/Marquee";

const T = [
  { name: "Osaro E.", city: "Benin City", text: "Bought a UK-used EliteBook. It works like new and they even installed my software. Very honest people." },
  { name: "Chioma N.", city: "Warri", text: "My iPhone arrived in two days, sealed and genuine. Paid with Paystack with no wahala." },
  { name: "Tunde A.", city: "Lagos", text: "Their custom gaming PC is a beast. Clean cable management and they explained every part." },
];

/** Scrolling reviews. PLACEHOLDER quotes: replace with real customer reviews (with permission) before promoting the site. */
export function Testimonials() {
  const Card = ({ t }: { t: (typeof T)[number] }) => (
    <figure className="w-[300px] shrink-0 rounded-[24px] border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:w-[360px]">
      <div className="flex items-center justify-between"><Stars value={5} size={14} /><Quote size={22} className="text-blue/15" /></div>
      <blockquote className="mt-3 text-[14.5px] leading-relaxed text-ink">{t.text}</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-blue to-violet font-display text-sm font-bold text-white">{t.name[0]}</span>
        <span className="text-sm font-semibold text-navy">{t.name} <span className="block text-xs font-normal text-muted">{t.city}</span></span>
      </figcaption>
    </figure>
  );
  return (
    <section className="overflow-hidden py-14 sm:py-20">
      <div className="container-x mb-8 text-center">
        <p className="eyebrow mb-2" data-reveal>Loved across Nigeria</p>
        <h2 className="h-display text-4xl sm:text-5xl" data-reveal>Don&apos;t take our word for it.</h2>
      </div>
      <Marquee duration={45}>{[...T, ...T].map((t, i) => <Card key={i} t={t} />)}</Marquee>
    </section>
  );
}
