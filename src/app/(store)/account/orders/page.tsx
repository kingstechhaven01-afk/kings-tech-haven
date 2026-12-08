import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { OrdersTable } from "@/components/order/OrdersTable";

export const metadata = { title: "My orders" };

export default async function OrdersPage() {
  const user = (await getCurrentUser())!;
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { items: { select: { quantity: true } } } });
  return (
    <section className="card p-5">
      <h1 className="mb-2 font-display text-lg font-extrabold uppercase">My orders</h1>
      {orders.length ? <OrdersTable orders={orders} /> : <p className="py-10 text-center text-sm text-muted">You haven&apos;t placed any orders yet. <Link href="/shop" className="font-semibold text-blue">Browse products</Link></p>}
    </section>
  );
}
