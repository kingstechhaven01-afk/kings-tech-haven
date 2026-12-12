"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, MoreVertical, PlusSquare, Share } from "lucide-react";
import { canPromptInstall, getPlatform, isStandalone, onInstallChange, promptInstall, type Platform } from "./pwa";

/** The /app page's main block: a real Install button where the phone allows it, clear steps everywhere else. */
export function InstallButton() {
  const [p, setP] = useState<Platform | null>(null);
  const [can, setCan] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setP(getPlatform());
    setInstalled(isStandalone());
    setCan(canPromptInstall());
    return onInstallChange(() => setCan(canPromptInstall()));
  }, []);
  if (!p) return <div className="h-14" />;

  if (installed)
    return <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2.5 font-semibold text-emerald-700"><CheckCircle2 size={18} /> You&apos;re using the King&apos;s Tech Haven app</p>;

  const step = (n: number, body: React.ReactNode) => (
    <li className="flex items-start gap-3"><b className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-sm text-white">{n}</b><span className="pt-0.5">{body}</span></li>
  );

  return (
    <div className="space-y-5">
      {can && (
        <button onClick={async () => { if (await promptInstall()) setInstalled(true); }} className="btn-primary btn-lg"><Download size={18} /> Install the app</button>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`rounded-3xl border p-5 ${p === "IOS" ? "border-blue ring-4 ring-blue/10" : "border-line"} bg-white`}>
          <p className="font-display font-extrabold text-navy">iPhone or iPad</p>
          <p className="mb-3 text-xs text-muted">Use Safari (iOS 16.4 or newer for notifications)</p>
          <ol className="space-y-3 text-sm text-ink">
            {step(1, <>Open this website in <b>Safari</b> and tap <Share size={16} className="inline text-blue" aria-label="Share" /> <b>Share</b>.</>)}
            {step(2, <>Scroll down and tap <PlusSquare size={16} className="inline text-blue" aria-hidden /> <b>Add to Home Screen</b>.</>)}
            {step(3, <>Tap <b>Add</b>. Open <b>King&apos;s Tech</b> from your home screen, then turn on notifications below.</>)}
          </ol>
        </div>
        <div className={`rounded-3xl border p-5 ${p === "ANDROID" ? "border-blue ring-4 ring-blue/10" : "border-line"} bg-white`}>
          <p className="font-display font-extrabold text-navy">Android</p>
          <p className="mb-3 text-xs text-muted">Chrome, Samsung Internet or Edge</p>
          <ol className="space-y-3 text-sm text-ink">
            {step(1, can ? <>Tap the blue <b>Install the app</b> button above.</> : <>Tap the menu <MoreVertical size={16} className="inline text-blue" aria-label="menu" /> at the top right of Chrome.</>)}
            {step(2, can ? <>Tap <b>Install</b> in the box that pops up.</> : <>Tap <b>Install app</b> (or <b>Add to Home screen</b>).</>)}
            {step(3, <>Open <b>King&apos;s Tech</b> from your home screen or app drawer.</>)}
          </ol>
        </div>
      </div>
      {p === "DESKTOP" && !can && <p className="text-sm text-muted">On a computer: in Chrome or Edge, click the install icon at the right end of the address bar.</p>}
    </div>
  );
}
