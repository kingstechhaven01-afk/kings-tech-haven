"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import type { StoreSettings } from "@/lib/site";
import { useStore } from "@/components/store/StoreProvider";

const GROUPS: { title: string; fields: [keyof StoreSettings, string, string?][] }[] = [
  { title: "Brand", fields: [["tagline", "Tagline"], ["announcement", "Top bar announcement"]] },
  { title: "Contact", fields: [["phone", "Phone"], ["whatsapp", "WhatsApp number (international, no +)", "e.g. 2348073066957"], ["email", "Email"], ["address", "Store address"], ["openingHours", "Opening hours"]] },
  { title: "Bank transfer details", fields: [["bankName", "Bank name"], ["bankAccountName", "Account name"], ["bankAccountNumber", "Account number"]] },
  { title: "Payment rules", fields: [["payOnDeliveryStates", "States allowed to pay on delivery", "comma-separated, e.g. Edo"]] },
  { title: "Social links (paste the link or just the @username)", fields: [["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"], ["x", "X (Twitter)"], ["youtube", "YouTube"]] },
];

export function SettingsForm({ initial, canEdit }: { initial: StoreSettings; canEdit: boolean }) {
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  const router = useRouter();
  return (
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      try { await api("/admin/settings", { method: "PUT", json: v }); toast({ title: "Settings saved", tone: "success" }); router.refresh(); }
      catch (err) { toast({ title: "Couldn't save", body: (err as Error).message, tone: "error" }); }
      finally { setBusy(false); }
    }}>
      {GROUPS.map((g) => (
        <section key={g.title} className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-display text-[13px] font-extrabold uppercase">{g.title}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {g.fields.map(([k, label, ph]) => (
              <div key={k} className={k === "address" || k === "announcement" ? "sm:col-span-2" : ""}>
                <label className="label" htmlFor={`s-${k}`}>{label}</label>
                <input id={`s-${k}`} className="input" value={v[k]} placeholder={ph} disabled={!canEdit} onChange={(e) => setV((x) => ({ ...x, [k]: e.target.value }))} />
              </div>
            ))}
          </div>
        </section>
      ))}
      {canEdit ? <button disabled={busy} className="btn-primary btn-lg">{busy && <Loader2 size={16} className="animate-spin" />} Save settings</button> : <p className="text-sm text-muted">Only admins can change settings.</p>}
    </form>
  );
}
