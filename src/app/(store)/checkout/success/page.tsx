import { bankInfo } from "@/lib/bank";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser, isStaff, validReceipt } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { OrderDetail } from "@/components/order/OrderDetail";
import { NotificationsToggle } from "@/components/app/NotificationsToggle";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string; t?: string }> }) {
  const { order: number, t } = await searchParams;
  if (!number) notFound();
  const [order, user, s] = await Promise.all([
    db.order.findUnique({ where: { orderNumber: number }, include: { items: true, events: { where: { isPublic: true }, orderBy: { createdAt: "asc" } } } }),
    getCurrentUser(),
    getSettings(),
  ]);
  if (!order || !(validReceipt(number, t) || (user && (order.userId === user.id || isStaff(user))))) notFound();
  const paid = order.paymentStatus === "PAID";
  const awaiting = order.paymentMethod === "BANK_TRANSFER" && !paid;
  const failed = order.paymentStatus === "FAILED";

  return (
    <div className="container-x max-w-4xl py-10">
      <div className="mb-8 text-center">
        <div className={`mx-auto grid size-16 place-items-center rounded-full ${failed ? "bg-red-50 text-danger" : paid ? "bg-emerald-50 text-success" : "bg-blue-50 text-blue"}`}>{paid ? <CheckCircle2 size={34} /> : <Clock size={32} />}</div>
        <h1 className="mt-4 text-2xl font-extrabold uppercase sm:text-3xl">{failed ? "Payment not completed" : paid ? "Thank you! Order confirmed" : "Order received"}</h1>
        <p className="mx-auto mt-2 max-w-lg text-muted">
          {failed ? "Your order is saved but the payment didn't go through. You can try again or choose bank transfer; call us if you need help." :
           awaiting ? bankInfo(s).ready ? "Your order is reserved. Please complete your bank transfer below; we'll confirm and get it moving." : "Your order is reserved. Message us on WhatsApp below and we'll send the account details once we confirm your item." :
           paid ? `We've emailed your receipt to ${order.email}. We'll keep you updated by SMS/WhatsApp.` :
           "We've received your order and will call you to confirm."}
        </p>
      </div>
      {!failed && order.status !== "CANCELLED" && (
        <div className="mb-6 flex flex-col items-center gap-3 rounded-3xl border border-line bg-white p-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-display font-extrabold text-navy">Follow your order on this phone</p>
            <p className="text-sm text-muted">We&apos;ll send a notification when it&apos;s confirmed, on its way and delivered.</p>
          </div>
          <NotificationsToggle orderNumber={order.orderNumber} receipt={t ?? undefined} compact />
        </div>
      )}
      <OrderDetail order={order} bank={bankInfo(s)} />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/track-order?order=${order.orderNumber}`} className="btn-dark">Track this order</Link>
        <Link href="/shop" className="btn-outline">Continue shopping</Link>
        <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello, I just placed order ${order.orderNumber}.`)}`} target="_blank" rel="noopener" className="btn-outline">WhatsApp us</a>
      </div>
    </div>
  );
}
