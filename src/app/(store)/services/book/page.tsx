import { CalendarCheck, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { listServices, servicePriceLabel } from "@/lib/services/bookings";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/ui/PageHeader";
import { BookingForm } from "@/components/services/BookingForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Book a service", description: "Book a repair, setup, installation or protection plan with King's Tech Haven, Benin City." };

export default async function BookServicePage({ searchParams }: { searchParams: Promise<{ service?: string; device?: string }> }) {
  const sp = await searchParams;
  const [services, user, s] = await Promise.all([listServices(), getCurrentUser(), getSettings()]);
  const options = services.map((x) => ({ slug: x.slug, name: x.name, priceLabel: servicePriceLabel(x), duration: x.duration, icon: x.icon, summary: x.summary, depositAmount: x.depositAmount, category: x.category }));
  const initial = options.find((o) => o.slug === sp.service)?.slug ?? "";
  return (
    <>
      <PageHeader title="Book a service" crumbs={[{ label: "Services", href: "/services" }, { label: "Book" }]} intro="Takes about a minute. We'll call or WhatsApp you to confirm the time and price before any work starts." />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[1fr_340px]">
        <BookingForm services={options} initialService={initial} initialDevice={sp.device?.slice(0, 150) ?? ""}
          user={user ? { name: `${user.firstName} ${user.lastName}`, email: user.email, phone: user.phone ?? "" } : null} />
        <aside className="space-y-4 lg:sticky lg:top-36 lg:h-fit">
          <div className="card p-5">
            <h2 className="font-display text-sm font-extrabold uppercase">Good to know</h2>
            <ul className="mt-3 space-y-3 text-sm text-muted">
              <li className="flex gap-2.5"><CalendarCheck size={17} className="mt-0.5 shrink-0 text-blue" /> We confirm your booking by phone or WhatsApp, usually within a few working hours.</li>
              <li className="flex gap-2.5"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-blue" /> You only pay once we agree the price. Repairs carry a 30-day warranty.</li>
              <li className="flex gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-blue" /> {s.address}. {s.openingHours}.</li>
            </ul>
          </div>
          <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent("Hello King's Tech Haven, I'd like to ask about a service.")}`} target="_blank" rel="noopener" className="btn-outline w-full"><MessageCircle size={16} /> Prefer WhatsApp? Chat with us</a>
        </aside>
      </div>
    </>
  );
}
