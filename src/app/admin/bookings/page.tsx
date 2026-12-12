import Link from "next/link";
import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { BOOKING_STATUSES, BOOKING_STATUS_LABEL } from "@/lib/constants";
import { BookingsManager } from "./BookingsManager";

export const metadata = { title: "Service bookings" };
export const dynamic = "force-dynamic";

const OPEN = ["NEW", "CONFIRMED", "IN_PROGRESS", "READY"];

export default async function Bookings({ searchParams }: { searchParams: Promise<{ status?: string; open?: string }> }) {
  const sp = await searchParams;
  const filter = sp.status === "ALL" ? undefined : sp.status && (BOOKING_STATUSES as readonly string[]).includes(sp.status) ? [sp.status] : sp.open ? undefined : OPEN;
  const [rows, counts] = await Promise.all([
    db.serviceBooking.findMany({ where: filter ? { status: { in: filter } } : {}, orderBy: [{ createdAt: "desc" }], take: 300 }),
    db.serviceBooking.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const c = Object.fromEntries(counts.map((x) => [x.status, x._count._all]));
  const tabs = [
    { key: undefined, label: "Open", n: OPEN.reduce((a, k) => a + (c[k] ?? 0), 0) },
    ...BOOKING_STATUSES.map((k) => ({ key: k, label: BOOKING_STATUS_LABEL[k], n: c[k] ?? 0 })),
    { key: "ALL", label: "All", n: Object.values(c).reduce((a, b) => a + b, 0) },
  ];
  const current = sp.status ?? undefined;
  return (
    <>
      <AdminTitle title="Service bookings" subtitle="New bookings also ping your phone through the ntfy app (same as orders)." action={<Link href="/services" target="_blank" className="btn-ghost btn-sm">View services page</Link>} />
      <nav className="scrollbar-none mb-4 flex gap-1.5 overflow-x-auto">
        {tabs.map((t) => (
          <Link key={t.label} href={t.key ? `/admin/bookings?status=${t.key}` : "/admin/bookings"} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${current === t.key ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-blue"}`}>{t.label} <span className="opacity-60">{t.n}</span></Link>
        ))}
      </nav>
      <BookingsManager open={sp.open ?? null} rows={rows.map((b) => ({ ...b, createdAt: b.createdAt.toISOString(), updatedAt: b.updatedAt.toISOString(), paidAt: b.paidAt?.toISOString() ?? null }))} />
    </>
  );
}
