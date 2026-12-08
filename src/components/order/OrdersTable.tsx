import Link from "next/link";
import { formatDate, formatNaira } from "@/lib/format";
import { StatusPill } from "./OrderDetail";

type Row = { id: string; orderNumber: string; createdAt: Date; total: number; status: string; paymentStatus: string; items: { quantity: number }[] };

export function OrdersTable({ orders }: { orders: Row[] }) {
  return (
    <ul className="divide-y divide-line">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/account/orders/${o.orderNumber}`} className="grid grid-cols-2 items-center gap-2 px-1 py-4 hover:bg-cloud/60 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:px-3">
            <span><span className="block font-semibold text-navy">{o.orderNumber}</span><span className="text-xs text-muted">{formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</span></span>
            <span className="text-right font-display font-extrabold text-navy sm:text-left">{formatNaira(o.total)}</span>
            <span className="flex flex-wrap gap-1.5"><StatusPill status={o.status} /></span>
            <span className="text-right text-xs font-semibold text-blue">View →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
