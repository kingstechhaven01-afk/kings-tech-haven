"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";
import { Panel } from "@/components/admin/ui";
import { formatNaira } from "@/lib/format";
import type { LoyaltySettings } from "@/lib/services/loyalty";

type NumKey = { [K in keyof LoyaltySettings]: LoyaltySettings[K] extends number ? K : never }[keyof LoyaltySettings];
type BoolKey = { [K in keyof LoyaltySettings]: LoyaltySettings[K] extends boolean ? K : never }[keyof LoyaltySettings];

const GROUPS: { title: string; toggles?: [BoolKey, string][]; fields: [NumKey, string, string][] }[] = [
  {
    title: "Earning & spending",
    toggles: [["enabled", "King Points switched on"]],
    fields: [
      ["earnPointsPer1000", "Points per ₦1,000 spent", "Credited when the order is delivered"],
      ["maxEarnPerOrder", "Most points one order can earn", "0 = no limit"],
      ["pointValueNaira", "Value of 1 point (₦)", "What a point is worth at checkout"],
      ["minRedeemPoints", "Minimum points before spending", ""],
      ["maxRedeemPercent", "Max % of an order paid with points", "Protects your profit"],
      ["maxRedeemNaira", "Max ₦ off one order with points", "0 = no fixed limit"],
      ["signupBonus", "Welcome bonus (points)", "For every new account"],
    ],
  },
  {
    title: "Refer a friend",
    toggles: [["referralEnabled", "Referrals switched on"]],
    fields: [
      ["friendReward", "Friend's welcome gift (points)", "Added when they join with a link/code"],
      ["referrerReward", "Reward for the inviter (points)", "After the friend's first delivered order"],
      ["referralMinOrder", "Friend's first order must be at least (₦)", ""],
    ],
  },
  {
    title: "Reviews & alerts",
    toggles: [["reviewsNeedApproval", "Check every review before it goes live (photo reviews are always checked)"], ["priceDropAlerts", "Send wishlist price-drop alerts"]],
    fields: [
      ["reviewPoints", "Points for a review (verified buyers)", ""],
      ["photoReviewPoints", "Extra points when it has a photo", ""],
    ],
  },
];

export function RewardsSettingsForm({ initial, canEdit }: { initial: LoyaltySettings; canEdit: boolean }) {
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  const router = useRouter();
  const example = 500_000;
  const rawPts = Math.floor((example / 1000) * v.earnPointsPer1000);
  const exPts = v.maxEarnPerOrder ? Math.min(rawPts, v.maxEarnPerOrder) : rawPts;
  const maxOff = Math.min(Math.floor((example * v.maxRedeemPercent) / 100), v.maxRedeemNaira || Infinity);
  return (
    <form className="space-y-5" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      try { await api("/admin/loyalty", { method: "PUT", json: v }); toast({ title: "Rewards settings saved", tone: "success" }); router.refresh(); }
      catch (err) { toast({ title: "Couldn't save", body: (err as Error).message, tone: "error" }); }
      finally { setBusy(false); }
    }}>
      <p className="rounded-2xl bg-blue-50 px-4 py-3 text-sm text-navy">
        Example: a {formatNaira(example)} laptop earns <b>{exPts} points</b> ({formatNaira(exPts * v.pointValueNaira)} back, {((exPts * v.pointValueNaira * 100) / example).toFixed(1)}%). Points can take at most <b>{formatNaira(maxOff)}</b> off that laptop, and never go below the floor price in its Price guide.
      </p>
      {GROUPS.map((g) => (
        <Panel key={g.title} title={g.title}>
          <div className="space-y-4 p-5">
            {g.toggles?.map(([k, label]) => (
              <label key={k} className="flex items-center gap-2.5 text-sm font-medium text-navy"><input type="checkbox" className="size-4 accent-[#152CFF]" checked={v[k]} disabled={!canEdit} onChange={(e) => setV((x) => ({ ...x, [k]: e.target.checked }))} /> {label}</label>
            ))}
            <div className="grid gap-4 sm:grid-cols-2">
              {g.fields.map(([k, label, hint]) => (
                <div key={k}>
                  <label className="label" htmlFor={`l-${k}`}>{label}</label>
                  <input id={`l-${k}`} type="number" inputMode="decimal" min={0} step={k === "earnPointsPer1000" || k === "maxRedeemPercent" ? "0.1" : "1"} className="input" value={v[k]} disabled={!canEdit} onChange={(e) => setV((x) => ({ ...x, [k]: e.target.value === "" ? 0 : Number(e.target.value) }))} />
                  {(hint || k.endsWith("Reward") || k === "signupBonus" || k.endsWith("Points") || k === "maxEarnPerOrder") && <p className="mt-1 text-[11px] text-muted">{hint}{hint && k !== "minRedeemPoints" && (k.endsWith("Reward") || k === "signupBonus" || k.endsWith("Points")) ? " · " : ""}{(k.endsWith("Reward") || k === "signupBonus" || k.endsWith("Points") || k === "minRedeemPoints" || k === "maxEarnPerOrder") ? `= ${formatNaira((v[k] as number) * v.pointValueNaira)}` : ""}</p>}
                </div>
              ))}
            </div>
          </div>
        </Panel>
      ))}
      {canEdit ? <button disabled={busy} className="btn-primary btn-lg">{busy && <Loader2 size={16} className="animate-spin" />} Save rewards settings</button> : <p className="text-sm text-muted">Only admins can change rewards settings.</p>}
    </form>
  );
}

export function AdjustPointsForm() {
  const [f, setF] = useState({ email: "", points: "", note: "" });
  const [busy, setBusy] = useState(false);
  const { toast } = useStore();
  const router = useRouter();
  return (
    <Panel title="Give or remove points">
      <form className="space-y-3 p-5" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const r = await api<{ balance: number }>("/admin/loyalty/adjust", { method: "POST", json: { email: f.email, points: Number(f.points), note: f.note } });
          toast({ title: "Points updated", body: `New balance: ${r.balance.toLocaleString()} points`, tone: "success" });
          setF({ email: "", points: "", note: "" });
          router.refresh();
        } catch (err) { toast({ title: "Couldn't update points", body: (err as Error).message, tone: "error" }); }
        finally { setBusy(false); }
      }}>
        <input className="input" type="email" placeholder="Customer's email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <div className="grid grid-cols-[110px_1fr] gap-2">
          <input className="input" type="number" placeholder="e.g. 200 or -50" value={f.points} onChange={(e) => setF({ ...f, points: e.target.value })} required />
          <input className="input" placeholder="Reason (customer sees this)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} required />
        </div>
        <button disabled={busy} className="btn-dark btn-sm">{busy && <Loader2 size={14} className="animate-spin" />} Update points</button>
        <p className="text-[11px] text-muted">Use for in-store purchases, apologies or competitions. A minus number removes points.</p>
      </form>
    </Panel>
  );
}
