import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { AdminTitle, td, th } from "@/components/admin/ui";
import { formatDate, formatNaira } from "@/lib/format";
import { StatusPill } from "@/components/order/OrderDetail";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUSES, PAYMENT_STATUS_LABEL } from "@/lib/constants";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; payment?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(sp.status ? { status: sp.status } : {}),
    ...(sp.payment ? { paymentStatus: sp.payment } : {}),
    ...(q ? { OR: [{ orderNumber: { contains: q.toUpperCase() } }, { email: { contains: q.toLowerCase() } }, { fullName: { contains: q } }, { phone: { contains: q } }] } : {}),
  };
  const [orders, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 30, take: 30, include: { _count: { select: { items: true } } } }),
    db.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / 30));
  const qs = (n: number) => { const p = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page") as [string, string][]); p.set("page", String(n)); return `?${p}`; };
  return (
    <>
      <AdminTitle title="Orders" subtitle={`${total} order(s)`} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Order no., name, email or phone" className="input h-10 max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="input h-10 w-auto"><option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}</select>
        <select name="payment" defaultValue={sp.payment ?? ""} className="input h-10 w-auto"><option value="">All payments</option>{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{PAYMENT_STATUS_LABEL[s]}</option>)}</select>
        <button className="btn-dark h-10">Filter</button>
        {(q || sp.status || sp.payment) && <Link href="/admin/orders" className="btn-ghost h-10">Clear</Link>}
      </form>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[900px] text-sm">
          <thead><tr className="border-b border-line"><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Delivery</th><th className={th}>Payment</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-0 hover:bg-cloud/50">
                <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-navy hover:text-blue">{o.orderNumber}</Link><p className="text-xs text-muted">{formatDate(o.createdAt, true)} · {o._count.items} item(s)</p></td>
                <td className={td}>{o.fullName}<p className="text-xs text-muted">{o.phone}</p></td>
                <td className={td}><span className="text-xs">{o.deliveryMethod === "PICKUP" ? "Store pickup" : `${o.city}, ${o.state}`}</span></td>
                <td className={td}><span className="text-xs">{PAYMENT_METHOD_LABEL[o.paymentMethod]}</span><br /><StatusPill status={o.paymentStatus} kind="payment" /></td>
                <td className={`${td} font-semibold`}>{formatNaira(o.total)}</td>
                <td className={td}><StatusPill status={o.status} /></td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="p-10 text-center text-muted">No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && <div className="mt-4 flex justify-center gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <Link key={n} href={qs(n)} className={`grid size-9 place-items-center rounded-lg text-sm ${n === page ? "bg-navy text-white" : "border border-line bg-white"}`}>{n}</Link>)}</div>}
    </>
  );
}
