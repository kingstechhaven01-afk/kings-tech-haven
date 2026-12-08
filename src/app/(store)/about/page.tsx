import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, Lightbulb, Rocket, Users } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "About us", description: "King's Tech Haven is a Benin City technology store selling genuine laptops, phones, tablets, gaming gear and accessories." };

export default async function AboutPage() {
  const s = await getSettings();
  const values = [
    { icon: Lightbulb, t: "Innovative", b: "We stay ahead of the latest technology so you don't have to." },
    { icon: BadgeCheck, t: "Confident", b: "Every device is genuine, inspected and backed by warranty." },
    { icon: Rocket, t: "Ambitious", b: "We want every Nigerian to have tech that unlocks bigger possibilities." },
    { icon: Users, t: "Accessible", b: "Fair prices, honest advice and flexible payment for everyone." },
  ];
  return (
    <>
      <PageHeader title="About King's Tech Haven" crumbs={[{ label: "About us" }]} intro={s.tagline} />
      <section className="container-x grid items-center gap-10 py-12 lg:grid-cols-2">
        <div className="prose-kth">
          <p className="eyebrow">Our story</p>
          <h2 className="!mt-2 text-3xl font-extrabold uppercase">A haven for genuine tech in Benin City</h2>
          <p>King&apos;s Tech Haven was built on a simple idea: buying a laptop, phone or gadget in Nigeria should be easy, honest and safe. Too many people have paid for &quot;original&quot; devices that turned out to be fake, or bought gadgets with no one to call when something went wrong.</p>
          <p>We changed that. From our store on Mission Road, Benin City, we supply brand-new and carefully tested UK-used laptops, smartphones, tablets, custom gaming PCs and accessories to students, professionals, businesses and gamers across Nigeria, with real warranty, honest advice and people who actually pick up the phone.</p>
          <p>Whether you walk into our store, chat with us on WhatsApp or shop online, you get the same promise: <b>Big Tech. Big Possibilities.</b></p>
        </div>
        <div className="brand-glow relative aspect-[4/3] overflow-hidden rounded-[28px] border border-line bg-cloud">
          <Image src="/products/laptop-navy.svg" alt="" fill className="object-contain p-10" sizes="50vw" />
          <div className="absolute right-6 bottom-6 left-6 rounded-2xl bg-white/90 p-4 backdrop-blur"><p className="text-xs text-muted">Visit us</p><p className="text-sm font-semibold text-navy">{s.address}</p><p className="text-xs text-muted">{s.openingHours}</p></div>
        </div>
      </section>
      <section className="container-x py-6">
        <h2 className="h-section mb-5">What we stand for</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, t, b }) => <div key={t} className="card p-6"><span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue to-violet text-white"><Icon size={20} /></span><h3 className="mt-4 text-lg font-extrabold">{t}</h3><p className="mt-1 text-sm text-muted">{b}</p></div>)}
        </div>
      </section>
      <section className="container-x py-12">
        <div className="flex flex-col items-start gap-5 rounded-[28px] bg-navy p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div><HeartHandshake className="text-sky-300" /><h2 className="mt-3 text-2xl font-extrabold text-white uppercase">Need advice before you buy?</h2><p className="mt-1 text-white/70">Tell us what you need and your budget. We&apos;ll recommend the right device.</p></div>
          <div className="flex gap-3"><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className="btn-primary btn-lg">WhatsApp us</a><Link href="/contact" className="btn btn-lg border border-white/20 text-white hover:bg-white/10">Contact</Link></div>
        </div>
      </section>
    </>
  );
}
