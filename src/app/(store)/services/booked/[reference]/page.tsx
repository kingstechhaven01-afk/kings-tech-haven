import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import { depositProviders, getBookingByReference, prettyDay } from "@/lib/services/bookings";
import { getSettings } from "@/lib/settings";
import { BOOKING_MODE_LABEL, BOOKING_STATUSES, BOOKING_STATUS_LABEL, BOOKING_TIME_LABEL } from "@/lib/constants";
import { formatNaira } from "@/lib/format";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import { PayDepositButton } from "@/components/services/PayDepositButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking", robots: { index: false } };

const FLOW = BOOKING_STATUSES.filter((s) => s !== "CANCELLED");

export default async function BookedPage({ params, searchParams }: { params: Promise<{ reference: string }>; searchParams: Promise<{ new?: string; paid?: string }> }) {
  const [{ reference }, sp] = await Promise.all([params, searchParams]);
  const [b, s] = await Promise.all([getBookingByReference(reference), getSettings()]);
  if (!b) notFound();
  const step = FLOW.indexOf(b.status as (typeof FLOW)[number]);
  const wa = `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello King's Tech Haven, about my booking ${b.reference} (${b.serviceName}).`)}`;
  const canPay = b.depositAmount > 0 && b.depositStatus !== "PAID" && b.status !== "CANCELLED" && depositProviders().length > 0;
  return (
    <div className="container-x max-w-3xl py-10 sm:py-14">
      {sp.new && (
        <div className="text-center" data-reveal>
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-white"><CheckCircle2 size={32} /></span>
          <h1 className="mt-5 text-3xl font-extrabold">Booking received</h1>
          <p className="mx-auto mt-2 max-w-md text-muted">Thank you, {b.fullName.split(" ")[0]}. We&apos;ll call or WhatsApp you on <b className="text-navy">{b.phone}</b> to confirm.</p>
        </div>
      )}
      {sp.paid && <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700">Deposit received. Thank you!</p>}
      <section className="card mt-8 overflow-hidden">
        <div className="brand-glow flex items-center gap-4 border-b border-line p-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue"><ServiceIcon name={b.service?.icon} /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Booking {b.reference}</p>
            <h2 className="font-display text-lg font-extrabold text-navy">{b.serviceName}</h2>
          </div>
          <span className={`chip ml-auto shrink-0 ${b.status === "CANCELLED" ? "bg-red-50 text-danger" : ""}`}>{BOOKING_STATUS_LABEL[b.status]}</span>
        </div>
        {b.status !== "CANCELLED" && (
          <ol className="grid grid-cols-5 gap-1 px-5 pt-5" aria-label="Progress">
            {FLOW.map((f, i) => (
              <li key={f} className="text-center">
                <span className={`block h-1.5 rounded-full ${i <= step ? "bg-gradient-to-r from-blue to-violet" : "bg-line"}`} />
                <span className={`mt-1.5 block text-[10px] leading-tight sm:text-[11px] ${i <= step ? "font-semibold text-navy" : "text-muted"}`}>{BOOKING_STATUS_LABEL[f]}</span>
              </li>
            ))}
          </ol>
        )}
        <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-muted">Device</dt><dd className="font-semibold text-navy">{b.device}</dd></div>
          <div><dt className="text-xs text-muted">Preferred time</dt><dd className="font-semibold text-navy">{prettyDay(b.preferredDate)} · {BOOKING_TIME_LABEL[b.preferredTime]}</dd></div>
          <div><dt className="text-xs text-muted">How</dt><dd className="font-semibold text-navy">{BOOKING_MODE_LABEL[b.mode]}</dd></div>
          <div><dt className="text-xs text-muted">Price</dt><dd className="font-semibold text-navy">{b.quotedPrice ? formatNaira(b.quotedPrice) : "We'll confirm with you"}</dd></div>
          {b.depositAmount > 0 && <div><dt className="text-xs text-muted">Deposit</dt><dd className="font-semibold text-navy">{formatNaira(b.depositAmount)} · {b.depositStatus === "PAID" ? "Paid" : "Not paid yet"}</dd></div>}
          <div className="sm:col-span-2"><dt className="text-xs text-muted">What you told us</dt><dd className="whitespace-pre-line text-ink">{b.issue}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-2 border-t border-line p-5">
          {canPay && <PayDepositButton reference={b.reference} amount={b.depositAmount} />}
          <a href={wa} target="_blank" rel="noopener" className="btn-dark"><MessageCircle size={16} /> WhatsApp us</a>
          <Link href="/services" className="btn-ghost"><CalendarCheck size={16} /> Book another service</Link>
        </div>
      </section>
      {b.mode === "WALK_IN" && b.status !== "CANCELLED" && (
        <p className="mt-5 flex items-start gap-2 text-sm text-muted"><MapPin size={16} className="mt-0.5 shrink-0 text-blue" /> Bring your device to {s.address}. {s.openingHours}. Please bring your charger and remember your password or screen lock.</p>
      )}
      <p className="mt-3 text-xs text-muted">Save this page or your reference <b>{b.reference}</b> to check progress any time.</p>
    </div>
  );
}
