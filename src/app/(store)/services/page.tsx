import Link from "next/link";
import { ArrowUpRight, CalendarCheck, Clock, MessageCircle, ShieldCheck, Store, Truck, Wrench } from "lucide-react";
import { listServices, servicePriceLabel } from "@/lib/services/bookings";
import { getSettings } from "@/lib/settings";
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_LABEL } from "@/lib/constants";
import { ServiceIcon } from "@/components/services/ServiceIcon";

export const revalidate = 300;
export const metadata = {
  title: "Repairs, setup & installation services",
  description: "Laptop and phone repairs, data transfer, software installation, CCTV and solar installation, protection plans and business IT support in Benin City. Book online.",
};

const STEPS = [
  { i: CalendarCheck, t: "Book online", b: "Pick a service, tell us about your device and choose a day that suits you." },
  { i: MessageCircle, t: "We confirm", b: "We call or WhatsApp you to confirm the time and the price before any work starts." },
  { i: Wrench, t: "We fix it", b: "Bring it to the shop, or we pick it up / come to you in Benin City." },
  { i: ShieldCheck, t: "Covered", b: "Repairs come with a 30-day warranty on the work and parts we fit." },
];

export default async function ServicesPage() {
  const [services, s] = await Promise.all([listServices(), getSettings()]);
  const groups = SERVICE_CATEGORIES.map((c) => ({ c, items: services.filter((x) => x.category === c) })).filter((g) => g.items.length);
  const featured = services.filter((x) => x.isFeatured).slice(0, 3);
  return (
    <>
      <section className="kth-keep relative isolate overflow-hidden bg-navy py-16 text-white sm:py-24">
        <div className="kth-aurora opacity-50" />
        <div className="kth-grid-lines" />
        <div className="container-x relative z-10">
          <p className="font-display text-[11px] font-bold tracking-[0.3em] text-[#6ee0ff] uppercase">King&apos;s Tech Haven services</p>
          <h1 className="h-display mt-4 max-w-3xl text-4xl text-white sm:text-6xl">Fixed right. Set up right. <span className="kth-gradient-text">Done for you.</span></h1>
          <p className="mt-5 max-w-xl text-white/75">Repairs, data transfer, software, CCTV, solar and protection plans by our own technicians on Mission Road, Benin City. Book in a minute; we confirm the price before we start.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services/book" data-magnetic className="btn btn-lg kth-shine relative bg-white text-navy hover:bg-white"><CalendarCheck size={17} /> Book a service</Link>
            <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent("Hello King's Tech Haven, I need help with a repair / service.")}`} target="_blank" rel="noopener" className="btn btn-lg glass text-white hover:bg-white/15"><MessageCircle size={17} /> Ask on WhatsApp</a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2"><Store size={15} className="text-[#6ee0ff]" /> Walk in: {s.openingHours}</li>
            <li className="flex items-center gap-2"><Truck size={15} className="text-[#6ee0ff]" /> Pickup &amp; home visits in Benin City</li>
            <li className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#6ee0ff]" /> 30-day repair warranty</li>
          </ul>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x -mt-10 relative z-10 grid gap-4 md:grid-cols-3">
          {featured.map((f, i) => (
            <Link key={f.id} href={`/services/book?service=${f.slug}`} data-reveal style={{ "--i": i } as React.CSSProperties} data-spotlight className="card group flex items-start gap-4 p-5 transition hover:border-blue/40">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue to-violet text-white"><ServiceIcon name={f.icon} /></span>
              <span className="min-w-0">
                <span className="block font-semibold text-navy group-hover:text-blue">{f.name}</span>
                <span className="mt-0.5 block text-sm font-bold text-blue">{servicePriceLabel(f)}</span>
              </span>
              <ArrowUpRight size={18} className="ml-auto shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue" />
            </Link>
          ))}
        </section>
      )}

      <nav className="container-x scrollbar-none mt-10 flex gap-2 overflow-x-auto" aria-label="Service types">
        {groups.map((g) => <a key={g.c} href={`#${g.c.toLowerCase()}`} className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy hover:border-blue hover:text-blue">{SERVICE_CATEGORY_LABEL[g.c]}</a>)}
      </nav>

      <div className="container-x space-y-12 py-10">
        {groups.map((g) => (
          <section key={g.c} id={g.c.toLowerCase()} className="scroll-mt-36">
            <p className="eyebrow">{g.c === "PROTECTION" ? "Peace of mind" : "Services"}</p>
            <h2 className="h-section mt-1">{SERVICE_CATEGORY_LABEL[g.c]}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((x, i) => (
                <li key={x.id} data-reveal style={{ "--i": i % 3 } as React.CSSProperties} className="card flex flex-col overflow-hidden">
                  {x.image ? (
                    <div className="kth-keep relative aspect-[16/9] bg-cloud"><img src={x.image} alt={x.name} loading="lazy" className="absolute inset-0 size-full object-cover" /></div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-3">
                      {!x.image && <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue"><ServiceIcon name={x.icon} size={20} /></span>}
                      <div className="min-w-0">
                        <h3 className="font-display text-[15px] font-extrabold text-navy">{x.name}</h3>
                        {x.duration && <p className="mt-0.5 flex items-center gap-1 text-xs text-muted"><Clock size={12} /> {x.duration}</p>}
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-muted">{x.summary}</p>
                    {x.description && (
                      <details className="mt-2 text-sm text-muted [&_summary]:cursor-pointer">
                        <summary className="text-xs font-semibold text-blue">More details</summary>
                        <p className="mt-2 whitespace-pre-line">{x.description}</p>
                      </details>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <p className="font-display text-base font-extrabold text-navy">{servicePriceLabel(x)}</p>
                      <Link href={`/services/book?service=${x.slug}`} className="btn-primary btn-sm">{x.priceType === "QUOTE" ? "Get a quote" : "Book now"}</Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="py-16 text-center text-muted">Services are coming soon. WhatsApp us for help.</p>}
      </div>

      <section className="border-t border-line bg-cloud/50 py-12 sm:py-16">
        <div className="container-x">
          <h2 className="h-section text-center">How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ i: I, t, b }, k) => (
              <li key={t} data-reveal style={{ "--i": k } as React.CSSProperties} className="card p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue"><I size={20} /></span>
                <h3 className="mt-4 text-lg font-extrabold">{k + 1}. {t}</h3>
                <p className="mt-2 text-sm text-muted">{b}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-sm text-muted">Prices shown are starting prices. Your exact price depends on the device and parts, and we always confirm it with you first.</p>
        </div>
      </section>
    </>
  );
}
