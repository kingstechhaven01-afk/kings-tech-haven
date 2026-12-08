"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { api } from "@/lib/client";
import { OrderDetail, type OrderData } from "@/components/order/OrderDetail";

export function TrackForm({ bank }: { bank: { bankName: string; bankAccountName: string; bankAccountNumber: string } }) {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("order") ?? "");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-8">
      <form
        className="card mx-auto grid max-w-3xl gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            setOrder(await api<OrderData>("/orders/track", { method: "POST", json: { orderNumber, contact } }));
          } catch (err) {
            setOrder(null);
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div><label htmlFor="on" className="label">Order number</label><input id="on" className="input uppercase" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="KTH-…" required /></div>
        <div><label htmlFor="ct" className="label">Email or phone</label><input id="ct" className="input" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="you@email.com or 080…" required /></div>
        <button disabled={busy} className="btn-primary h-[42px]">{busy ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Track</button>
        {error && <p role="alert" className="text-sm text-danger sm:col-span-3">{error}</p>}
      </form>
      {order && <div className="mx-auto max-w-4xl"><OrderDetail order={order} bank={bank} /></div>}
    </div>
  );
}
