import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSettings } from "@/lib/settings";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: "Call, WhatsApp, email or visit King's Tech Haven on Mission Road, Benin City." };

export default async function ContactPage() {
  const s = await getSettings();
  const items = [
    { icon: Phone, t: "Call us", v: s.phone, href: `tel:${s.phone}` },
    { icon: MessageCircle, t: "WhatsApp", v: s.phone, href: `https://wa.me/${s.whatsapp}` },
    { icon: Mail, t: "Email", v: s.email, href: `mailto:${s.email}` },
    { icon: Clock, t: "Opening hours", v: s.openingHours },
  ];
  return (
    <>
      <PageHeader title="Contact us" crumbs={[{ label: "Contact" }]} intro="Questions about a product, an order or a repair? We usually reply within minutes during opening hours." />
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map(({ icon: Icon, t, v, href }) => {
              const body = <><Icon size={20} className="text-blue" /><p className="mt-3 text-xs text-muted">{t}</p><p className="font-semibold break-words text-navy">{v}</p></>;
              return href ? <a key={t} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="card p-5 transition hover:border-blue/30">{body}</a> : <div key={t} className="card p-5">{body}</div>;
            })}
          </div>
          {[s.instagram, s.tiktok, s.facebook, s.x, s.youtube].some(Boolean) && (
            <div className="card p-5"><p className="mb-3 text-xs text-muted">Follow us for deals, unboxings and tech tips</p><SocialLinks s={s} tone="light" /></div>
          )}
          <div className="card overflow-hidden">
            <div className="flex gap-3 p-5"><MapPin className="shrink-0 text-blue" size={20} /><div><p className="text-xs text-muted">Visit our store</p><p className="font-semibold text-navy">{s.address}</p></div></div>
            <iframe title="Map to King's Tech Haven" className="h-64 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent("Mission Road, Benin City, Edo State, Nigeria")}&output=embed`} />
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
