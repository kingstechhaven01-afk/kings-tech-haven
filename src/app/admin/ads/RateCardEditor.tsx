"use client";
import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Panel } from "@/components/admin/ui";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";
import type { RateCard } from "@/lib/services/ads";

/** The prices shown on the public /advertise page. */
export function RateCardEditor({ initial }: { initial: RateCard }) {
  const [card, setCard] = useState(initial);
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  const setRow = (i: number, k: keyof RateCard["rows"][number], v: string) => setCard((c) => ({ ...c, rows: c.rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  return (
    <Panel title="Rate card (shown on /advertise)" action={<a href="/advertise" target="_blank" className="text-xs font-semibold text-blue">Open page</a>}>
      <div className="space-y-4 p-5">
        <div><label className="label" htmlFor="rc-intro">Intro text</label><textarea id="rc-intro" className="input min-h-20" value={card.intro} onChange={(e) => setCard({ ...card, intro: e.target.value })} /></div>
        {card.rows.map((r, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1.3fr_1fr_0.8fr_auto]">
            <input aria-label="Placement" className="input" value={r.slot} onChange={(e) => setRow(i, "slot", e.target.value)} placeholder="Placement" />
            <input aria-label="Price" className="input" value={r.price} onChange={(e) => setRow(i, "price", e.target.value)} placeholder="₦50,000" />
            <input aria-label="Period" className="input" value={r.period} onChange={(e) => setRow(i, "period", e.target.value)} placeholder="per week" />
            <button type="button" aria-label="Remove" onClick={() => setCard({ ...card, rows: card.rows.filter((_, j) => j !== i) })} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-danger"><Trash2 size={15} /></button>
            <input aria-label="Description" className="input sm:col-span-4" value={r.note} onChange={(e) => setRow(i, "note", e.target.value)} placeholder="Short description" />
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCard({ ...card, rows: [...card.rows, { slot: "", price: "", period: "per week", note: "" }] })} className="btn-ghost btn-sm"><Plus size={14} /> Add row</button>
          <button type="button" disabled={busy} className="btn-dark btn-sm" onClick={async () => {
            setBusy(true);
            try { await api("/admin/ads/rate-card", { method: "PUT", json: { ...card, rows: card.rows.filter((r) => r.slot.trim()) } }); toast({ title: "Rate card saved", tone: "success" }); }
            catch (e) { toast({ title: "Couldn't save", body: (e as Error).message, tone: "error" }); }
            finally { setBusy(false); }
          }}>{busy && <Loader2 size={14} className="animate-spin" />} Save rate card</button>
        </div>
      </div>
    </Panel>
  );
}
