"use client";
import { useState } from "react";
import { Cake, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";
import { BirthdayPicker, birthdayPayload, type BirthdayValue } from "./BirthdayPicker";

/** Profile section: the customer's birthday, so King's Tech Haven can celebrate them. */
export function BirthdayCard({ initial }: { initial: { day: number; month: number; year: number | null } | null }) {
  const [v, setV] = useState<BirthdayValue>({ day: initial ? String(initial.day) : "", month: initial ? String(initial.month) : "", year: initial?.year ? String(initial.year) : "" });
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  return (
    <form
      className="card mt-5 space-y-4 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const birthday = birthdayPayload(v);
        if (!birthday) return toast({ title: "Choose the day and month", tone: "error" });
        setBusy(true);
        try {
          await api("/account/birthday", { method: "PUT", json: { birthday } });
          toast({ title: "Birthday saved 🎂", body: "We'll be sure to celebrate you!", tone: "success" });
        } catch (err) {
          toast({ title: "Couldn't save", body: (err as Error).message, tone: "error" });
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="flex items-center gap-2 font-display text-lg font-extrabold uppercase"><Cake size={20} className="text-violet" /> Your birthday</h2>
      <p className="text-sm text-muted">You&apos;re family. Tell us your birthday and we&apos;ll send you a personal King&apos;s Tech Haven birthday wish, with a little treat. The year is optional.</p>
      <BirthdayPicker idPrefix="pf-bday" value={v} onChange={setV} />
      <button disabled={busy} className="btn-primary">{busy && <Loader2 size={16} className="animate-spin" />} Save birthday</button>
    </form>
  );
}
