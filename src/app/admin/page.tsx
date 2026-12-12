import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Clock, ShoppingCart, Users, Wallet } from "lucide-react";
import { getAnalytics } from "@/lib/services/admin";
import { AdminTitle, Panel, td, th } from "@/components/admin/ui";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { formatDate, formatNaira } from "@/lib/format";
import { StatusPill } from "@/components/order/OrderDetail";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = [7, 30, 90].includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 30;
  const [a, pendingReviews] = await Promise.all([getAnalytics(days), db.review.count({ where: { status: "PENDING" } })]);
  const methodTotal = Object.values(a.byMethod).reduce((s, v) => s + v, 0) || 1;
  const tiles = [
    { label: "Revenue (paid)", value: formatNaira(a.revenue), icon: Wallet, change: a.revenueChange },
    { label: "Paid orders", value: String(a.paidOrders), icon: ShoppingCart, sub: `${a.ordersCount} placed in total` },
    { label: "Average order", value: formatNaira(a.averageOrder), icon: Wallet },
    { label: "Needs action", value: String(a.pendingOrders), icon: Clock, sub: "pending / confirmed / processing", href: "/admin/orders?status=PENDING" },
    { label: "Customers", value: String(a.customers), icon: Users, sub: `+${a.newCustomers} new` },
  ];
  return (
    <>
      <AdminTitle
        title="Dashboard"
        subtitle={`Sales and activity for the last ${days} days`}
        action={<div className="flex rounded-full border border-line bg-white p-1 text-xs font-semibold">{[7, 30, 90].map((d) => <Link key={d} href={`/admin?days=${d}`} className={`rounded-full px-3 py-1.5 ${d === days ? "bg-navy text-white" : "text-navy hover:bg-cloud"}`}>{d} days</Link>)}</div>}
      />
      {pendingReviews > 0 && <Link href="/admin/reviews" className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 hover:bg-amber-100"><span>⭐ {pendingReviews} customer review{pendingReviews === 1 ? "" : "s"} waiting for your approval</span><ArrowUpRight size={16} /></Link>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {tiles.map((t) => {
          const body = (
            <>
              <t.icon size={18} className="text-blue" />
              <p className="mt-3 font-display text-2xl font-extrabold text-navy">{t.value}</p>
              <p className="text-xs text-muted">{t.label}</p>
              {t.change != null && <p className={`mt-1 flex items-center gap-0.5 text-xs font-semibold ${t.change >= 0 ? "text-success" : "text-danger"}`}>{t.change >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(t.change)}% vs previous {days} days</p>}
              {t.sub && <p className="mt-1 text-[11px] text-muted">{t.sub}</p>}
            </>
          );
          return t.href ? <Link key={t.label} href={t.href} className="rounded-2xl border border-line bg-white p-4 hover:border-blue/30">{body}</Link> : <div key={t.label} className="rounded-2xl border border-line bg-white p-4">{body}</div>;
        })}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Daily revenue (paid orders)"><div className="p-5"><RevenueChart data={a.daily} /></div></Panel>
        <Panel title="Revenue by payment method">
          <ul className="space-y-4 p-5">
            {Object.entries(a.byMethod).sort((x, y) => y[1] - x[1]).map(([m, v]) => (
              <li key={m}>
                <div className="flex justify-between text-sm"><span>{PAYMENT_METHOD_LABEL[m]}</span><span className="font-semibold">{formatNaira(v)}</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-cloud"><div className="h-2 rounded-full bg-blue" style={{ width: `${(v / methodTotal) * 100}%` }} /></div>
              </li>
            ))}
            {!Object.keys(a.byMethod).length && <li className="text-sm text-muted">No paid orders in this period.</li>}
          </ul>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-xs font-semibold text-blue">All orders</Link>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-line"><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
              <tbody>
                {a.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0 hover:bg-cloud/60">
                    <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-navy hover:text-blue">{o.orderNumber}</Link><p className="text-xs text-muted">{formatDate(o.createdAt, true)}</p></td>
                    <td className={td}>{o.fullName}</td>
                    <td className={`${td} font-semibold`}>{formatNaira(o.total)}</td>
                    <td className={td}><div className="flex flex-wrap gap-1"><StatusPill status={o.status} /><StatusPill status={o.paymentStatus} kind="payment" /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="space-y-5">
          <Panel title="Low stock" action={<Link href="/admin/products" className="text-xs font-semibold text-blue">Manage</Link>}>
            <ul className="divide-y divide-line">
              {a.lowStock.map((p) => <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"><Link href={`/admin/products/${p.id}`} className="truncate hover:text-blue">{p.name}</Link><span className={`flex shrink-0 items-center gap-1 text-xs font-bold ${p.stock === 0 ? "text-danger" : "text-warning"}`}><AlertTriangle size={13} />{p.stock === 0 ? "Out" : `${p.stock} left`}</span></li>)}
              {!a.lowStock.length && <li className="px-5 py-4 text-sm text-muted">All products are well stocked.</li>}
            </ul>
          </Panel>
          <Panel title="Top sellers">
            <ol className="divide-y divide-line">
              {a.topItems.map((t, i) => <li key={t.name} className="flex items-center gap-3 px-5 py-2.5 text-sm"><span className="w-4 text-xs font-bold text-muted">{i + 1}</span><span className="flex-1 truncate">{t.name}</span><span className="text-xs font-semibold">{t.quantity} sold</span></li>)}
              {!a.topItems.length && <li className="px-5 py-4 text-sm text-muted">No sales yet in this period.</li>}
            </ol>
          </Panel>
          <Panel title="Orders by status">
            <ul className="grid grid-cols-2 gap-2 p-4">
              {a.byStatus.map((s) => <li key={s.status}><Link href={`/admin/orders?status=${s.status}`} className="flex justify-between rounded-xl bg-cloud px-3 py-2 text-xs hover:bg-blue-50"><span>{ORDER_STATUS_LABEL[s.status]}</span><b>{s.count}</b></Link></li>)}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
