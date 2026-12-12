"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { disablePush, enablePush, getPushState, type PushState } from "./pwa";

/**
 * "Turn on notifications" switch. With orderNumber + receipt (order-confirmed page) a guest's phone also
 * follows that order, so status updates reach them without an account.
 */
export function NotificationsToggle({ orderNumber, receipt, compact = false }: { orderNumber?: string; receipt?: string; compact?: boolean }) {
  const { toast } = useStore();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    getPushState().then(setState).catch(() => setState("unsupported"));
  }, []);

  async function turnOn() {
    setBusy(true);
    try {
      const r = await enablePush(orderNumber ? { orderNumber, receipt } : {});
      setState("on");
      toast({ title: "Notifications are on", body: r.followingOrder ? `We'll tell you as order ${orderNumber} moves.` : "Order updates, price drops and deals will come to this phone.", tone: "success" });
    } catch (e) {
      setState(await getPushState().catch(() => "off" as const));
      toast({ title: "Notifications not turned on", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }
  async function turnOff() {
    setBusy(true);
    await disablePush();
    setState("off");
    setBusy(false);
    toast({ title: "Notifications turned off on this phone" });
  }

  if (state === null) return <div className={compact ? "h-10" : "h-24"} />;
  if (state === "unsupported") return compact ? null : <p className="text-sm text-muted">This browser can&apos;t show notifications. Try Chrome on Android, or install the app on iPhone.</p>;

  if (state === "needs-install")
    return (
      <div className={`rounded-2xl border border-line bg-cloud p-4 text-sm ${compact ? "" : ""}`}>
        <p className="flex items-center gap-2 font-semibold text-navy"><BellRing size={17} className="text-blue" /> iPhone: add the app first</p>
        <p className="mt-1 text-muted">Apple only allows notifications inside the installed app. Add King&apos;s Tech Haven to your Home Screen, open it from there, then turn notifications on.</p>
        <Link href="/app" className="btn-outline btn-sm mt-3">Show me how</Link>
      </div>
    );

  if (state === "blocked")
    return <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><b>Notifications are blocked for this site.</b> Open your browser settings → Site settings → Notifications, allow King&apos;s Tech Haven, then come back.</p>;

  if (state === "on")
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700"><Bell size={16} /> Notifications are on{orderNumber ? " for this phone" : ""}</span>
        {orderNumber ? (
          <button onClick={turnOn} disabled={busy} className="btn-outline btn-sm">{busy ? <Loader2 size={14} className="animate-spin" /> : <BellRing size={14} />} Follow this order</button>
        ) : (
          <button onClick={turnOff} disabled={busy} className="btn-ghost btn-sm text-muted"><BellOff size={14} /> Turn off</button>
        )}
      </div>
    );

  return (
    <button onClick={turnOn} disabled={busy} className={compact ? "btn-outline" : "btn-primary btn-lg"}>
      {busy ? <Loader2 size={17} className="animate-spin" /> : <Bell size={17} />} {orderNumber ? "Get updates on this order" : "Turn on notifications"}
    </button>
  );
}
