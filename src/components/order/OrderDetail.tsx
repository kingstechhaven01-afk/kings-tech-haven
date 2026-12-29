import Image from "next/image";
import { Check, Circle, X } from "lucide-react";
import { formatDate, formatNaira } from "@/lib/format";
import type { BankInfo } from "@/lib/bank";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/constants";

export type OrderData = {
  orderNumber: string; status: string; paymentStatus: string; paymentMethod: string; deliveryMethod: string; createdAt: string | Date;
  fullName: string; phone: string; email: string; addressLine1: string; addressLine2: string | null; city: string; state: string;
  subtotal: number; discount: number; shippingFee: number; total: number; couponCode: string | null; pointsDiscount?: number; pointsRedeemed?: number; pointsEarned?: number;
  items: { id: string; name: string; image: string | null; unitPrice: number; quantity: number }[];
  events: { id: string; status: string; note: string | null; createdAt: string | Date }[];
};

const FLOW_DELIVERY = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
const FLOW_PICKUP = ["PENDING", "CONFIRMED", "PROCESSING", "READY_FOR_PICKUP", "DELIVERED"];

export function StatusPill({ status, kind = "order" }: { status: string; kind?: "order" | "payment" }) {
  const label = kind === "order" ? ORDER_STATUS_LABEL[status] : PAYMENT_STATUS_LABEL[status];
  const tone =
    status === "DELIVERED" || status === "PAID" ? "bg-emerald-50 text-emerald-700" :
    status === "CANCELLED" || status === "FAILED" ? "bg-red-50 text-red-700" :
    status === "PENDING" || status === "AWAITING_CONFIRMATION" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${tone}`}>{label ?? status}</span>;
}

export function OrderTimeline({ order }: { order: Pick<OrderData, "status" | "deliveryMethod" | "events"> }) {
  if (order.status === "CANCELLED")
    return <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><X size={16} /> This order was cancelled.</p>;
  const flow = order.deliveryMethod === "PICKUP" ? FLOW_PICKUP : FLOW_DELIVERY;
  const current = flow.indexOf(order.status);
  return (
    <ol className="relative grid gap-0 sm:grid-cols-[repeat(var(--n),1fr)]" style={{ ["--n" as string]: flow.length }}>
      {flow.map((s, i) => {
        const done = i <= current;
        const ev = [...order.events].reverse().find((e) => e.status === s);
        return (
          <li key={s} className="relative flex gap-3 pb-5 sm:flex-col sm:items-center sm:pb-0 sm:text-center">
            {i < flow.length - 1 && <span className={`absolute top-7 left-[13px] h-[calc(100%-20px)] w-0.5 sm:top-[13px] sm:left-1/2 sm:h-0.5 sm:w-full ${i < current ? "bg-blue" : "bg-line"}`} />}
            <span className={`relative z-10 grid size-7 shrink-0 place-items-center rounded-full ${done ? "bg-blue text-white" : "border-2 border-line bg-white text-line"}`}>{done ? <Check size={14} strokeWidth={3} /> : <Circle size={8} fill="currentColor" />}</span>
            <span className="sm:mt-2">
              <span className={`block text-[13px] font-semibold ${done ? "text-navy" : "text-muted"}`}>{ORDER_STATUS_LABEL[s]}</span>
              {ev && <span className="block text-[11px] text-muted">{formatDate(ev.createdAt, true)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ order, bank }: { order: OrderData; bank?: BankInfo }) {
  return (
    <div className="space-y-5">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted">Order number</p>
            <p className="font-display text-lg font-extrabold text-navy">{order.orderNumber}</p>
            <p className="text-xs text-muted">Placed {formatDate(order.createdAt, true)}</p>
          </div>
          <div className="flex flex-wrap gap-2"><StatusPill status={order.status} /><StatusPill status={order.paymentStatus} kind="payment" /></div>
        </div>
        <div className="mt-6"><OrderTimeline order={order} /></div>
      </div>

      {bank && order.paymentMethod === "BANK_TRANSFER" && order.paymentStatus !== "PAID" && order.status !== "CANCELLED" && (
        <div className="rounded-[var(--radius-card)] border-2 border-blue/30 bg-blue-50/60 p-5 sm:p-6">
          <h3 className="font-display text-sm font-extrabold uppercase">Complete your bank transfer</h3>
          {bank.ready ? (<>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-muted">Bank</dt><dd className="font-semibold">{bank.bankName}</dd></div>
            <div><dt className="text-muted">Account name</dt><dd className="font-semibold">{bank.bankAccountName}</dd></div>
            <div><dt className="text-muted">Account number</dt><dd className="font-display text-xl font-extrabold tracking-wider text-navy">{bank.bankAccountNumber}</dd></div>
            <div><dt className="text-muted">Amount</dt><dd className="font-display text-xl font-extrabold text-navy">{formatNaira(order.total)}</dd></div>
          </dl>
          <p className="mt-3 text-sm">Use <b>{order.orderNumber}</b> as your transfer narration, then send your receipt on WhatsApp so we can confirm quickly.</p>
          </>) : (<>
            <p className="mt-3 text-sm">Total to pay: <b>{formatNaira(order.total)}</b>. Message us with your order number. We confirm your item is ready, then send our account details. Only pay into an account we send you from our official WhatsApp number.</p>
            <a href={`https://wa.me/${bank.whatsapp}?text=${encodeURIComponent(`Hello King's Tech Haven, I just placed order ${order.orderNumber} (${formatNaira(order.total)}). Please confirm it and send your account details.`)}`} target="_blank" rel="noopener" className="mt-4 inline-flex h-12 items-center justify-center rounded-full bg-[#25D366] px-6 font-semibold text-white hover:bg-[#1ebe5b]">Get account details on WhatsApp</a>
          </>)}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="card p-5 sm:p-6">
          <h3 className="font-display text-sm font-extrabold uppercase">Items</h3>
          <ul className="mt-3 divide-y divide-line">
            {order.items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 py-3">
                <span className="relative size-14 shrink-0 rounded-lg bg-cloud">{it.image && <Image src={it.image} alt="" fill sizes="56px" className="object-contain p-1.5" />}</span>
                <span className="min-w-0 flex-1 text-sm"><span className="line-clamp-2 font-medium">{it.name}</span><span className="text-xs text-muted">{it.quantity} × {formatNaira(it.unitPrice)}</span></span>
                <span className="text-sm font-semibold">{formatNaira(it.unitPrice * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-line pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatNaira(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>−{formatNaira(order.discount)}</dd></div>}
            {!!order.pointsDiscount && <div className="flex justify-between text-violet"><dt>King Points ({order.pointsRedeemed} pts)</dt><dd>−{formatNaira(order.pointsDiscount)}</dd></div>}
            {!!order.pointsEarned && <div className="flex justify-between text-violet"><dt>King Points earned</dt><dd>+{order.pointsEarned}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.deliveryMethod === "PICKUP" ? "Store pickup" : order.shippingFee ? formatNaira(order.shippingFee) : "Free"}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd className="font-display text-navy">{formatNaira(order.total)}</dd></div>
          </dl>
        </div>
        <div className="card space-y-4 p-5 text-sm sm:p-6">
          <div><h3 className="font-display text-sm font-extrabold uppercase">{order.deliveryMethod === "PICKUP" ? "Pickup" : "Delivery address"}</h3>
            <p className="mt-2">{order.fullName}<br />{order.addressLine1}{order.addressLine2 && <><br />{order.addressLine2}</>}<br />{order.city}, {order.state}<br />{order.phone}</p></div>
          <div><h3 className="font-display text-sm font-extrabold uppercase">Payment</h3><p className="mt-2">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p></div>
          {order.events.some((e) => e.note) && (
            <div><h3 className="font-display text-sm font-extrabold uppercase">Updates</h3>
              <ul className="mt-2 space-y-2">{order.events.filter((e) => e.note).map((e) => <li key={e.id}><span className="text-xs text-muted">{formatDate(e.createdAt, true)}</span><br />{e.note}</li>)}</ul></div>
          )}
        </div>
      </div>
    </div>
  );
}
