"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Download, MoreVertical, PlusSquare, Share, X } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { canPromptInstall, enablePush, getPlatform, getPushState, isStandalone, onInstallChange, promptInstall } from "./pwa";

const DISMISS_KEY = "kth-install-dismissed";
const NOTIFY_KEY = "kth-notify-asked";
const VIEWS_KEY = "kth-pageviews";
const QUIET_DAYS = 10;
const HIDDEN_ON = ["/checkout", "/app", "/login", "/register"];

const recently = (key: string, days: number) => {
  const t = Number(localStorage.getItem(key) || 0);
  return Date.now() - t < days * 86_400_000;
};

/**
 * A polite "Get the app" card. Shows after the second page (or 30 seconds), never during checkout,
 * and stays away for 10 days after "Not now". Inside the installed app it offers notifications instead.
 */
export function InstallPrompt() {
  const pathname = usePathname();
  const { toast } = useStore();
  const [mode, setMode] = useState<null | "install" | "ios" | "android-menu" | "notify">(null);
  const [steps, setSteps] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return setMode(null);
    const views = Number(sessionStorage.getItem(VIEWS_KEY) || 0) + 1;
    sessionStorage.setItem(VIEWS_KEY, String(views));
    if (mode) return;
    const p = getPlatform();

    let cancelled = false;
    const decide = async () => {
      if (cancelled) return;
      if (isStandalone()) {
        // Already using the app: offer notifications once (iPhones can only get them inside the app).
        if (recently(NOTIFY_KEY, 30)) return;
        if ((await getPushState()) === "off") setMode("notify");
        return;
      }
      if (recently(DISMISS_KEY, QUIET_DAYS) || localStorage.getItem("kth-app-installed")) return;
      if (canPromptInstall()) return setMode("install");
      if (p === "IOS") return setMode("ios");
      if (p === "ANDROID") return setMode("android-menu");
    };
    const delay = views >= 2 ? 4000 : 30_000;
    const t = setTimeout(decide, delay);
    const off = onInstallChange(() => canPromptInstall() && !isStandalone() && !recently(DISMISS_KEY, QUIET_DAYS) && views >= 2 && setMode((m) => m ?? "install"));
    return () => {
      cancelled = true;
      clearTimeout(t);
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!mode) return null;

  const close = () => {
    localStorage.setItem(mode === "notify" ? NOTIFY_KEY : DISMISS_KEY, String(Date.now()));
    setMode(null);
  };

  async function install() {
    setBusy(true);
    const yes = await promptInstall().catch(() => false);
    setBusy(false);
    if (yes) {
      toast({ title: "Installing the app", body: "Look for the King's Tech Haven icon on your home screen.", tone: "success" });
      setMode(null);
    } else close();
  }

  async function notify() {
    setBusy(true);
    try {
      await enablePush();
      toast({ title: "Notifications are on", body: "We'll tell you about your orders, price drops and the best deals.", tone: "success" });
    } catch (e) {
      toast({ title: "Notifications not turned on", body: (e as Error).message, tone: "error" });
    } finally {
      setBusy(false);
      localStorage.setItem(NOTIFY_KEY, String(Date.now()));
      setMode(null);
    }
  }

  const title = mode === "notify" ? "Never miss a deal" : "Get the King's Tech Haven app";
  const text =
    mode === "notify"
      ? "Turn on notifications for order updates, price drops on your wishlist and members-only deals."
      : "Shop faster from your home screen, get order updates and deals. Free, and it takes no space.";

  return (
    <div role="dialog" aria-label={title} className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] md:inset-x-auto md:bottom-6 md:left-6 md:w-[400px]">
      <div className="kth-install-card relative overflow-hidden rounded-3xl border border-line bg-white p-4 shadow-[0_24px_60px_-20px_rgba(0,8,79,.45)]">
        <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-gradient-to-br from-blue/25 to-violet/25 blur-2xl" />
        <button onClick={close} aria-label="Close" className="absolute top-3 right-3 grid size-8 place-items-center rounded-full text-muted hover:bg-cloud"><X size={17} /></button>
        <div className="relative flex gap-3.5 pr-7">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#fff] shadow-sm ring-1 ring-line">
            {mode === "notify" ? <Bell className="text-blue" size={24} /> : <Image src="/brand/logo-mark.png" alt="" width={22} height={38} />}
          </span>
          <div className="min-w-0">
            <p className="font-display text-[15px] leading-tight font-extrabold text-navy">{title}</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">{text}</p>
          </div>
        </div>

        {mode === "ios" && steps && (
          <ol className="relative mt-3 space-y-2 rounded-2xl bg-cloud p-3 text-[13px] text-ink">
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">1</b><span className="leading-6">Tap <Share size={15} className="inline align-[-2px] text-blue" aria-label="Share" /> <b>Share</b> at the bottom (or top) of Safari</span></li>
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">2</b><span className="leading-6">Scroll down, tap <PlusSquare size={15} className="inline align-[-2px] text-blue" aria-hidden /> <b>Add to Home Screen</b></span></li>
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">3</b><span className="leading-6">Tap <b>Add</b>, then open King&apos;s Tech from your home screen</span></li>
          </ol>
        )}
        {mode === "android-menu" && steps && (
          <ol className="relative mt-3 space-y-2 rounded-2xl bg-cloud p-3 text-[13px] text-ink">
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">1</b><span className="leading-6">Tap the browser menu <MoreVertical size={15} className="inline align-[-2px] text-blue" aria-label="menu" /> (top right)</span></li>
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">2</b><span className="leading-6">Tap <b>Install app</b> or <b>Add to Home screen</b></span></li>
            <li className="flex items-start gap-2"><b className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-[11px] text-white">3</b><span className="leading-6">Tap <b>Install</b> to confirm</span></li>
          </ol>
        )}

        <div className="relative mt-3.5 flex items-center gap-2">
          {mode === "install" && <button onClick={install} disabled={busy} className="btn-primary flex-1"><Download size={16} /> Install app</button>}
          {mode === "notify" && <button onClick={notify} disabled={busy} className="btn-primary flex-1"><Bell size={16} /> Turn on notifications</button>}
          {(mode === "ios" || mode === "android-menu") && (steps
            ? <Link href="/app" onClick={() => setMode(null)} className="btn-outline flex-1">More help</Link>
            : <button onClick={() => setSteps(true)} className="btn-primary flex-1"><Download size={16} /> Show me how</button>)}
          <button onClick={close} className="btn-ghost">Not now</button>
        </div>
      </div>
    </div>
  );
}
