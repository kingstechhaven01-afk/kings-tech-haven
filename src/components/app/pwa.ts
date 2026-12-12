"use client";
/**
 * Browser helpers for the installable app: install prompt, platform detection and push notifications.
 * Everything here fails quietly on browsers that don't support a feature.
 */

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Called once by AppRegister: keeps Chrome's "install" event so our own button can use it later. */
export function captureInstallPrompt() {
  if (typeof window === "undefined") return;
  // The early script in the page head may already have caught it before React started.
  const early = (window as Window & { __kthBIP?: InstallEvent }).__kthBIP;
  if (early) (deferred = early), emit();
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    localStorage.setItem("kth-app-installed", "1");
    emit();
  });
}

export const onInstallChange = (fn: () => void) => (listeners.add(fn), () => void listeners.delete(fn));
export const canPromptInstall = () => !!deferred;

/** Shows the phone's own "Install app" dialog. Returns true if the person said yes. */
export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  emit();
  await e.prompt();
  const { outcome } = await e.userChoice;
  return outcome === "accepted";
}

export type Platform = "IOS" | "ANDROID" | "DESKTOP" | "OTHER";
export function getPlatform(): Platform {
  if (typeof navigator === "undefined") return "OTHER";
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac: spot it by touch support.
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "IOS";
  if (/Android/i.test(ua)) return "ANDROID";
  if (/Windows|Macintosh|Linux|CrOS/i.test(ua)) return "DESKTOP";
  return "OTHER";
}

/** True when the store is running as the installed app (opened from the home-screen icon). */
export function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true || document.referrer.startsWith("android-app://");
}

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

function keyToBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(() => navigator.serviceWorker.ready);
}

export type PushState = "unsupported" | "needs-install" | "blocked" | "off" | "on";

/** Where this phone stands with notifications. iPhones only allow them inside the installed app. */
export async function getPushState(): Promise<PushState> {
  if (getPlatform() === "IOS" && !isStandalone()) return "needs-install";
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

async function save(sub: PushSubscription, extra: Record<string, unknown> = {}) {
  const res = await fetch("/api/v1/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ subscription: sub.toJSON(), platform: getPlatform(), installed: isStandalone(), ...extra }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) throw new Error(json?.error?.message ?? "Couldn't turn on notifications. Please try again.");
  return json.data as { subscribed: boolean; followingOrder: boolean };
}

/** Asks permission (must be called from a tap), subscribes, and saves it on the server. */
export async function enablePush(extra: { orderNumber?: string; receipt?: string } = {}) {
  if (!pushSupported()) throw new Error("This browser can't receive notifications.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error(permission === "denied" ? "Notifications are blocked. Allow them in your phone's settings for this site." : "Notifications were not turned on.");
  const reg = await registration();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const r = await fetch("/api/v1/push").then((x) => x.json());
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(r.data.publicKey) });
  }
  return save(sub, extra);
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await fetch("/api/v1/push/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

/** On app start: re-save an existing subscription so it is linked to whoever is signed in now. */
export async function refreshPush() {
  if (!pushSupported() || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (sub) await save(sub).catch(() => {});
}

export async function registerServiceWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch (e) {
    console.warn("[app] service worker", e);
  }
}
