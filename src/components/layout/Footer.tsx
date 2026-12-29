import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { SocialLinks } from "./SocialLinks";
import { paymentConfig } from "@/lib/payments";
import type { StoreSettings } from "@/lib/site";

const COLS = [
  { title: "Shop", links: [["All products", "/shop"], ["Laptops", "/category/laptops"], ["Smartphones", "/category/smartphones"], ["Tablets", "/category/tablets"], ["Gaming", "/category/gaming"], ["Accessories", "/category/accessories"], ["Repairs & services", "/services"], ["Book a repair", "/services/book"]] },
  { title: "Customer care", links: [["Get the app", "/app"], ["Track your order", "/track-order"], ["My account", "/account"], ["King Points rewards", "/rewards"], ["Refer a friend", "/account/rewards"], ["Wishlist", "/wishlist"], ["Compare products", "/compare"], ["FAQs", "/faq"], ["Contact us", "/contact"]] },
  { title: "Company", links: [["About King's Tech Haven", "/about"], ["Advertise with us", "/advertise"], ["Warranty & returns", "/warranty-returns"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"]] },
];

export function Footer({ s }: { s: StoreSettings }) {
  const cfg = paymentConfig();
  const pay = [...(cfg.paystack ? ["Paystack"] : []), ...(cfg.flutterwave ? ["Flutterwave"] : []), ...(cfg.paystack || cfg.flutterwave ? ["Visa", "Mastercard", "Verve"] : []), "Bank transfer", "Pay at pickup", `Pay on delivery (${s.payOnDeliveryStates})`];
  return (
    <footer className="kth-keep mt-16 bg-navy text-white">
      <div className="border-b border-white/10">
        <div className="container-x grid gap-6 py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
          <div>
            <h2 className="h-display text-2xl text-white sm:text-3xl">Get deals before anyone else.</h2>
            <p className="mt-1 text-sm text-white/70">New arrivals, price drops and exclusive promo codes. No spam.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo inverted tagline={s.tagline} />
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/70">Genuine laptops, phones, tablets, gaming gear and accessories, with real warranty and honest advice.</p>
          <ul className="mt-5 space-y-2.5 text-sm text-white/80">
            <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-sky-300" />{s.address}</li>
            <li><a href={`tel:${s.phone}`} className="flex gap-2.5 hover:text-white"><Phone size={16} className="shrink-0 text-sky-300" />{s.phone}</a></li>
            <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" className="flex gap-2.5 hover:text-white"><MessageCircle size={16} className="shrink-0 text-sky-300" />WhatsApp us</a></li>
            <li><a href={`mailto:${s.email}`} className="flex gap-2.5 break-all hover:text-white"><Mail size={16} className="shrink-0 text-sky-300" />{s.email}</a></li>
          </ul>
          <div className="mt-5"><SocialLinks s={s} /></div>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-xs font-bold tracking-[0.25em] text-white/60 uppercase">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([l, h]) => <li key={h}><Link href={h} className="text-white/70 transition hover:text-white">{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} King&apos;s Tech Haven. {s.tagline}
            <br />
            Registered with SMEDAN · SUID-7120-8736-2918-6579
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <span>Ways to pay:</span>
            {pay.map((x) => <span key={x} className="rounded-md border border-white/15 px-2 py-0.5 text-[10.5px] text-white/80">{x}</span>)}
          </p>
        </div>
      </div>
    </footer>
  );
}
