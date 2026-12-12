import Link from "next/link";
import { Wrench } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { prettyDay } from "@/lib/services/bookings";
import { BOOKING_STATUS_LABEL } from "@/lib/constants";
import { formatNaira } from "@/lib/format";

export const metadata = { title: "My service bookings" };

export default async function MyBookings() {
  const user = (await getCurrentUser())!;
  // Includes bookings made as a guest with the same email before signing in.
  const rows = await db.serviceBooking.findMany({ where: { OR: [{ userId: user.id }, { email: user.email, userId: null }] }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <section className="card p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="font-display text-sm font-extrabold uppercase">My service bookings</h1>
        <Link href="/services/book" className="btn-primary btn-sm">Book a service</Link>
      </div>
      {rows.length ? (
        <ul className="divide-y divide-line">
          {rows.map((b) => (
            <li key={b.id}>
              <Link href={`/services/booked/${b.reference}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 hover:text-blue">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy">{b.serviceName}</span>
                  <span className="block text-xs text-muted">{b.reference} · {b.device} · {prettyDay(b.preferredDate)}</span>
                </span>
                {b.quotedPrice ? <span className="text-sm font-semibold text-navy">{formatNaira(b.quotedPrice)}</span> : null}
                <span className={`chip ${b.status === "CANCELLED" ? "bg-red-50 text-danger" : b.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : ""}`}>{BOOKING_STATUS_LABEL[b.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-10 text-center text-sm text-muted"><Wrench className="mx-auto mb-3 text-blue" size={26} />No bookings yet. Repairs, setup, CCTV, solar and protection plans: <Link href="/services" className="font-semibold text-blue">see our services</Link>.</div>
      )}
    </section>
  );
}
