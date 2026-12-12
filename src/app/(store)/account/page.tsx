import Link from "next/link";
import { Crown, Package, ShoppingBag, Truck } from "lucide-react";
import { AlertsList } from "@/components/rewards/AlertsList";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { ensureLoyaltyAccount, getLoyaltySettings } from "@/lib/services/loyalty";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { OrdersTable } from "@/components/order/OrdersTable";
import { formatNaira } from "@/lib/format";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = (await getCurrentUser())!;
  const [orders, spent, open, acct, loyalty, alerts] = await Promise.all([
    db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { items: { select: { quantity: true } } } }),
    db.order.aggregate({ where: { userId: user.id, paymentStatus: "PAID" }, _sum: { total: true } }),
    db.order.count({ where: { userId: user.id, status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP"] } } }),
    ensureLoyaltyAccount(user.id),
    getLoyaltySettings(),
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const stats = [
    { label: "Orders", value: String(await db.order.count({ where: { userId: user.id } })), icon: Package },
    { label: "In progress", value: String(open), icon: Truck },
    { label: `King Points · ${formatNaira(acct.balance * loyalty.pointValueNaira)}`, value: acct.balance.toLocaleString(), icon: Crown, href: "/account/rewards" },
    { label: "Total spent", value: formatNaira(spent._sum.total ?? 0), icon: ShoppingBag },
  ];
  return (
    <div className="space-y-6">
      <div className="brand-glow card p-6">
        <h1 className="text-2xl font-extrabold">Hello, {user.firstName} 👋</h1>
        <p className="mt-1 text-sm text-muted">Here&apos;s what&apos;s happening with your orders.</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, ...rest }) => {
            const body = <><Icon size={18} className="text-blue" /><p className="mt-2 font-display text-xl font-extrabold text-navy">{value}</p><p className="text-xs text-muted">{label}</p></>;
            const href = "href" in rest ? (rest.href as string) : null;
            return <li key={label} className="rounded-2xl border border-line bg-white p-4 transition hover:border-blue/40">{href ? <Link href={href} className="block">{body}</Link> : body}</li>;
          })}
        </ul>
      </div>
      <section className="card p-5">
        <h2 className="mb-1 font-display text-sm font-extrabold uppercase">Alerts</h2>
        <AlertsList items={alerts} />
      </section>
      <section className="card p-5">
        <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-sm font-extrabold uppercase">Recent orders</h2><Link href="/account/orders" className="text-xs font-semibold text-blue">See all</Link></div>
        {orders.length ? <OrdersTable orders={orders} /> : <p className="py-8 text-center text-sm text-muted">No orders yet. <Link href="/shop" className="font-semibold text-blue">Start shopping</Link></p>}
      </section>
      <RecentlyViewed compact />
    </div>
  );
}
