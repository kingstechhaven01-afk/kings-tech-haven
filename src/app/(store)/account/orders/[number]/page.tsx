import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { OrderDetail } from "@/components/order/OrderDetail";

export default async function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = (await getCurrentUser())!;
  const [order, s] = await Promise.all([
    db.order.findFirst({ where: { orderNumber: number, userId: user.id }, include: { items: true, events: { where: { isPublic: true }, orderBy: { createdAt: "asc" } } } }),
    getSettings(),
  ]);
  if (!order) notFound();
  return (
    <div>
      <Link href="/account/orders" className="mb-4 inline-block text-sm font-semibold text-blue">← All orders</Link>
      <OrderDetail order={order} bank={{ bankName: s.bankName, bankAccountName: s.bankAccountName, bankAccountNumber: s.bankAccountNumber }} />
    </div>
  );
}
