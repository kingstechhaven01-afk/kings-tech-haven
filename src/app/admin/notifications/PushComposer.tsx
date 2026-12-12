"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, Loader2, Send, Smartphone } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";
import { NotificationsToggle } from "@/components/app/NotificationsToggle";
import { Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

type Counts = { total: number; customers: number; staff: number; android: number; ios: number; installed: number };
type Row = { id: string; title: string; body: string; url: string | null; audience: string; sent: number; failed: number; sentBy: string | null; createdAt: string };

const TEMPLATES = [
  { label: "Deal", title: "🔥 Today's deal at King's Tech Haven", body: "Save big on selected laptops today only. Tap to see the price before it's gone.", url: "/shop?sale=1" },
  { label: "New arrival", title: "Just landed: new stock in store", body: "Fresh gadgets are in. Genuine, with warranty. Tap to be first.", url: "/shop?sort=newest" },
  { label: "Christmas", title: "Merry Christmas from King's Tech Haven 🎄", body: "Thank you for shopping with us this year. Free laptop bag + wireless mouse with every laptop this December!", url: "/category/laptops" },
  { label: "Weekend", title: "Weekend special 👑", body: "Visit us on Mission Road, Benin City, or order online with delivery across Nigeria.", url: "/" },
];
const AUD = [
  { id: "ALL", label: "Everyone", hint: "all phones" },
  { id: "CUSTOMERS", label: "Signed-in customers", hint: "customers with an account" },
  { id: "STAFF", label: "Test: my staff phones", hint: "only admin/staff phones" },
] as const;

export function PushComposer({ isAdmin, counts, history }: { isAdmin: boolean; counts: Counts; history: Row[] }) {
  const router = useRouter();
  const { toast } = useStore();
  const [f, setF] = useState({ title: "", body: "", url: "/", image: "", audience: (isAdmin ? "ALL" : "STAFF") as string });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const reach = f.audience === "ALL" ? counts.total : f.audience === "CUSTOMERS" ? counts.customers : counts.staff;

  async function send() {
    if (f.audience !== "STAFF" && !confirm(`Send this to ${reach} phone${reach === 1 ? "" : "s"} now? It can't be taken back.`)) return;
    setBusy(true);
    try {
      const r = await api<{ sent: number; failed: number }>("/admin/push", { method: "POST", json: { ...f, image: f.image || null } });
      toast({ title: `Sent to ${r.sent} phone${r.sent === 1 ? "" : "s"}`, body: r.failed ? `${r.failed} could not be reached (old or switched off).` : undefined, tone: "success" });
      if (f.audience !== "STAFF") setF({ ...f, title: "", body: "" });
      router.refresh();
    } catch (e) {
      toast({ title: "Couldn't send", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue";
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[["Phones reachable", counts.total], ["Customers", counts.customers], ["Staff phones", counts.staff], ["Android", counts.android], ["iPhone", counts.ios], ["Using installed app", counts.installed]].map(([l, n]) => (
          <div key={l} className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">{l}</p><p className="mt-1 font-display text-2xl font-extrabold text-navy">{n}</p></div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Send a notification">
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">
              <span className="self-center text-xs font-semibold text-muted">Quick start:</span>
              {TEMPLATES.map((t) => <button key={t.label} type="button" onClick={() => setF({ ...f, title: t.title, body: t.body, url: t.url })} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-navy hover:border-blue">{t.label}</button>)}
            </div>
            <label className="block text-sm font-semibold text-navy">Title <span className="font-normal text-muted">({f.title.length}/80)</span>
              <input className={`${input} mt-1.5`} maxLength={80} value={f.title} onChange={set("title")} placeholder="e.g. 🔥 HP EliteBook 840 G8 now ₦520,000" />
            </label>
            <label className="block text-sm font-semibold text-navy">Message <span className="font-normal text-muted">({f.body.length}/300)</span>
              <textarea className={`${input} mt-1.5 min-h-24`} maxLength={300} value={f.body} onChange={set("body")} placeholder="Short and clear. Say what it is, the price, and why now." />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-navy">Opens this page
                <input className={`${input} mt-1.5`} value={f.url} onChange={set("url")} placeholder="/product/... or /shop" />
              </label>
              <label className="block text-sm font-semibold text-navy">Picture link <span className="font-normal text-muted">(optional, Android)</span>
                <input className={`${input} mt-1.5`} value={f.image} onChange={set("image")} placeholder="https://... or /products/..." />
              </label>
            </div>
            <fieldset>
              <legend className="text-sm font-semibold text-navy">Send to</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {AUD.filter((a) => isAdmin || a.id === "STAFF").map((a) => (
                  <button key={a.id} type="button" onClick={() => setF({ ...f, audience: a.id })} className={`rounded-full px-4 py-2 text-sm font-semibold ${f.audience === a.id ? "bg-navy text-white" : "border border-line bg-white text-navy hover:border-blue"}`}>{a.label}</button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted">This will reach {reach} phone{reach === 1 ? "" : "s"}. Tip: send a test to your own phone first.</p>
            </fieldset>
            <button onClick={send} disabled={busy || f.title.trim().length < 2 || f.body.trim().length < 2} className="btn-primary">{busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {f.audience === "STAFF" ? "Send test" : "Send now"}</button>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Preview">
            <div className="p-5">
              <div className="rounded-2xl bg-[#1f2333] p-3.5 text-white shadow-lg">
                <div className="flex items-center gap-2 text-[11px] text-white/60"><Image src="/brand/icon-48.png" alt="" width={16} height={16} className="rounded" /> King&apos;s Tech · now</div>
                <p className="mt-1.5 text-sm font-semibold">{f.title || "Your title"}</p>
                <p className="mt-0.5 text-[13px] text-white/80">{f.body || "Your message will appear here."}</p>
                {f.image && /^(https:\/\/|\/)/.test(f.image) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.image} alt="" className="mt-2.5 max-h-40 w-full rounded-xl object-cover" />
                )}
              </div>
            </div>
          </Panel>
          <Panel title="Your phone">
            <div className="space-y-3 p-5 text-sm">
              <p className="flex gap-2 text-muted"><Smartphone size={18} className="shrink-0 text-blue" /> Install the app on your phone and turn on notifications while signed in as admin. You&apos;ll get every new order and payment here too, for free.</p>
              <NotificationsToggle compact />
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="Sent notifications">
        {history.length === 0 ? <p className="p-8 text-center text-sm text-muted"><Bell className="mx-auto mb-2 text-blue" /> Nothing sent yet.</p> : (
          <ul className="divide-y divide-line">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="font-semibold text-navy">{h.title}</p>
                  <p className="text-sm text-muted">{h.body}</p>
                  <p className="mt-1 text-xs text-muted">{formatDate(h.createdAt)} · {AUD.find((a) => a.id === h.audience)?.label ?? h.audience}{h.sentBy ? ` · ${h.sentBy}` : ""}{h.url ? ` · opens ${h.url}` : ""}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{h.sent} reached{h.failed ? ` · ${h.failed} failed` : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
