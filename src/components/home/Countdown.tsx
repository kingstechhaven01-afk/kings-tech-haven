"use client";
import { useEffect, useState } from "react";

/** Counts down to the next midnight in Nigeria (WAT, UTC+1). Today's deals reset daily. */
function msToMidnightWAT() {
  const now = Date.now();
  const wat = new Date(now + 3600_000);
  const next = Date.UTC(wat.getUTCFullYear(), wat.getUTCMonth(), wat.getUTCDate() + 1) - 3600_000;
  return next - now;
}

export function Countdown({ dark = true }: { dark?: boolean }) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    setMs(msToMidnightWAT());
    const t = setInterval(() => setMs(msToMidnightWAT()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = ms === null ? 0 : Math.floor(ms / 1000);
  const parts = [
    { v: Math.floor(s / 3600), l: "Hrs" },
    { v: Math.floor((s % 3600) / 60), l: "Min" },
    { v: s % 60, l: "Sec" },
  ];
  return (
    <div className="flex items-center gap-2" role="timer" aria-label="Time left on today's deal">
      {parts.map((p, i) => (
        <div key={p.l} className="flex items-center gap-2">
          <div className={`grid min-w-[62px] place-items-center rounded-2xl px-2 py-2 ${dark ? "glass" : "border border-line bg-white"}`}>
            <span key={p.v} className={`font-display text-2xl font-extrabold tabular-nums sm:text-3xl ${dark ? "text-white" : "text-navy"} animate-[kth-flip-in_.35s_var(--ease-out-expo)_both]`} suppressHydrationWarning>{ms === null ? "--" : String(p.v).padStart(2, "0")}</span>
            <span className={`text-[10px] tracking-[0.2em] uppercase ${dark ? "text-white/50" : "text-muted"}`}>{p.l}</span>
          </div>
          {i < 2 && <span className={`font-display text-xl font-bold ${dark ? "text-white/30" : "text-navy/30"}`}>:</span>}
        </div>
      ))}
    </div>
  );
}
