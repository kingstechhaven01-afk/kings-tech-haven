import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { formatDate, formatNaira } from "@/lib/format";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from "@/lib/constants";
import { OrderTimeline, StatusPill } from "@/components/order/OrderDetail";
import { OrderActions } from "./OrderActions";

export const metadata = { title: "Order" };

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, events: { orderBy: { createdAt: "asc" } }, user: { select: { id: true, email: true } } } });
  if (!o) notFound();
  return (
    <>
      <Link href="/admin/orders" className="mb-3 inline-block text-sm font-semibold text-blue">← Orders</Link>
      <AdminTitle title={o.orderNumber} subtitle={`Placed ${formatDate(o.createdAt, true)} · via ${o.source}`} action={<div className="flex gap-2"><StatusPill status={o.status} /><StatusPill status={o.paymentStatus} kind="payment" /></div>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Progress"><div className="p-5"><OrderTimeline order={o} /></div></Panel>
          <Panel title="Items">
            <ul className="divide-y divide-line">
              {o.items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="relative size-12 shrink-0 rounded-lg bg-cloud">{it.image && <Image src={it.image} alt="" fill sizes="48px" className="object-contain p-1" />}</span>
                  <span className="flex-1"><span className="font-medium">{it.name}</span><br /><span className="text-xs text-muted">{it.sku} · {it.quantity} × {formatNaira(it.unitPrice)}</span></span>
                  <span className="font-semibold">{formatNaira(it.quantity * it.unitPrice)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatNaira(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount ({o.couponCode})</dt><dd>−{formatNaira(o.discount)}</dd></div>}
              {o.pointsDiscount > 0 && <div className="flex justify-between"><dt className="text-muted">King Points ({o.pointsRedeemed} pts)</dt><dd>−{formatNaira(o.pointsDiscount)}</dd></div>}
              {o.pointsEarned > 0 && <div className="flex justify-between"><dt className="text-muted">Points earned (on delivery)</dt><dd>+{o.pointsEarned} pts</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{formatNaira(o.shippingFee)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatNaira(o.total)}</dd></div>
            </dl>
          </Panel>
          <Panel title="History">
            <ol className="space-y-3 p-5 text-sm">
              {[...o.events].reverse().map((e) => (
                <li key={e.id} className="flex gap-3">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${e.isPublic ? "bg-blue" : "bg-gray-300"}`} />
                  <span><b>{ORDER_STATUS_LABEL[e.status] ?? e.status}</b>{!e.isPublic && <span className="ml-1 text-xs text-muted">(internal)</span>}<br />{e.note && <span>{e.note}<br /></span>}<span className="text-xs text-muted">{formatDate(e.createdAt, true)}</span></span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="space-y-5">
          <OrderActions id={o.id} status={o.status} paymentStatus={o.paymentStatus} deliveryMethod={o.deliveryMethod} />
          <Panel title="Customer">
            <div className="space-y-1 p-5 text-sm">
              <p className="font-semibold">{o.fullName}</p>
              <p><a href={`mailto:${o.email}`} className="text-blue">{o.email}</a></p>
              <p><a href={`tel:${o.phone}`} className="text-blue">{o.phone}</a> · <a href={`https://wa.me/234${o.phone.replace(/\D/g, "").replace(/^0/, "").replace(/^234/, "")}`} target="_blank" rel="noopener" className="text-blue">WhatsApp</a></p>
              <p className="text-xs text-muted">{o.user ? "Registered customer" : "Guest checkout"}</p>
            </div>
          </Panel>
          <Panel title={o.deliveryMethod === "PICKUP" ? "Store pickup" : "Delivery"}>
            <div className="space-y-1 p-5 text-sm">
              <p>{o.addressLine1}{o.addressLine2 && `, ${o.addressLine2}`}</p>
              <p>{o.city}, {o.state}</p>
              {o.deliveryNote && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs">Note: {o.deliveryNote}</p>}
            </div>
          </Panel>
          <Panel title="Payment">
            <div className="space-y-1 p-5 text-sm">
              <p>{PAYMENT_METHOD_LABEL[o.paymentMethod]}</p>
              {o.paymentReference && <p className="text-xs text-muted">Ref: {o.paymentReference}</p>}
              {o.paidAt && <p className="text-xs text-muted">Paid {formatDate(o.paidAt, true)}</p>}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
