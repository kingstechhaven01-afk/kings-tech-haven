"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { Panel } from "@/components/admin/ui";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_STATUSES, PAYMENT_STATUS_LABEL } from "@/lib/constants";
import { useStore } from "@/components/store/StoreProvider";

export function OrderActions({ id, status, paymentStatus, deliveryMethod }: { id: string; status: string; paymentStatus: string; deliveryMethod: string }) {
  const [s, setS] = useState(status);
  const [p, setP] = useState(paymentStatus);
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useStore();
  const statuses = ORDER_STATUSES.filter((x) => (deliveryMethod === "PICKUP" ? !["SHIPPED", "OUT_FOR_DELIVERY"].includes(x) : x !== "READY_FOR_PICKUP"));
  const submit = async (override?: { status?: string; paymentStatus?: string }) => {
    if ((override?.status ?? s) === "CANCELLED" && status !== "CANCELLED" && !confirm("Cancel this order? Stock will be returned to inventory.")) return;
    setBusy(true);
    try {
      await api(`/admin/orders/${id}`, { method: "PATCH", json: { status: override?.status ?? (s !== status ? s : undefined), paymentStatus: override?.paymentStatus ?? (p !== paymentStatus ? p : undefined), note: note || undefined, notify } });
      setNote("");
      toast({ title: "Order updated", tone: "success" });
      router.refresh();
    } catch (e) {
      toast({ title: "Update failed", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Panel title="Update order">
      <div className="space-y-4 p-5">
        {paymentStatus !== "PAID" && status !== "CANCELLED" && (
          <button disabled={busy} onClick={() => submit({ paymentStatus: "PAID" })} className="btn-primary w-full">Confirm payment received</button>
        )}
        <div><label className="label" htmlFor="os">Order status</label><select id="os" className="input" value={s} onChange={(e) => setS(e.target.value)} disabled={status === "CANCELLED"}>{statuses.map((x) => <option key={x} value={x}>{ORDER_STATUS_LABEL[x]}</option>)}</select></div>
        <div><label className="label" htmlFor="ps">Payment status</label><select id="ps" className="input" value={p} onChange={(e) => setP(e.target.value)}>{PAYMENT_STATUSES.map((x) => <option key={x} value={x}>{PAYMENT_STATUS_LABEL[x]}</option>)}</select></div>
        <div><label className="label" htmlFor="on">Note to customer (optional)</label><textarea id="on" className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Dispatched with GIG Logistics, waybill 12345" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-[#152CFF]" /> Email the customer about this update</label>
        <button disabled={busy || (s === status && p === paymentStatus && !note)} onClick={() => submit()} className="btn-dark w-full">{busy && <Loader2 size={16} className="animate-spin" />} Save update</button>
      </div>
    </Panel>
  );
}
