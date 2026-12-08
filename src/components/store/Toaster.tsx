"use client";
import Link from "next/link";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useStore } from "./StoreProvider";

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6 md:right-6 md:left-auto md:items-end">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-2xl bg-navy px-4 py-3 text-white shadow-2xl">
          {t.tone === "error" ? <XCircle size={18} className="mt-0.5 shrink-0 text-red-300" /> : t.tone === "success" ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-300" /> : <Info size={18} className="mt-0.5 shrink-0 text-sky-300" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{t.title}</p>
            {t.body && <p className="truncate text-xs text-white/70">{t.body}</p>}
          </div>
          {t.href && <Link href={t.href} onClick={() => dismissToast(t.id)} className="shrink-0 self-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold hover:bg-white/20">{t.action ?? "View"}</Link>}
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="shrink-0 text-white/60 hover:text-white"><X size={16} /></button>
        </div>
      ))}
    </div>
  );
}
