"use client";
import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import { useStore } from "../store/StoreProvider";

export function PayDepositButton({ reference, amount }: { reference: string; amount: number }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  return (
    <button type="button" disabled={busy} className="btn-primary" onClick={async () => {
      setBusy(true);
      try {
        const r = await api<{ paymentUrl: string }>(`/bookings/${reference}/pay`, { method: "POST", json: {} });
        window.location.href = r.paymentUrl;
      } catch (e) {
        toast({ title: "Couldn't start payment", body: (e as Error).message, tone: "error" });
        setBusy(false);
      }
    }}>
      {busy ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />} Pay {formatNaira(amount)} deposit
    </button>
  );
}
