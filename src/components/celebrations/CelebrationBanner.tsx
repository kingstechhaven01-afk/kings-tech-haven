"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Cake, Check, Copy, Crown, PartyPopper, X } from "lucide-react";
import type { Greeting } from "@/lib/services/celebrations";

const seen = (k: string) => { try { return localStorage.getItem(`kth-greet-${k}`) === "1"; } catch { return false; } };
const markSeen = (k: string) => { try { localStorage.setItem(`kth-greet-${k}`, "1"); } catch {} };

/**
 * Personal greetings: a birthday card (once per day, on the customer's birthday) and a slim
 * "Welcome to <Month>" bar for the first days of each month. Both can be dismissed.
 */
export function CelebrationBanner({ greeting }: { greeting: Pick<Greeting, "monthly" | "birthday"> }) {
  const { monthly, birthday } = greeting;
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState(false);
  const [barHidden, setBarHidden] = useState(true);
  const [copied, setCopied] = useState(false);
  const bar = birthday ?? monthly;
  useEffect(() => {
    setReady(true);
    if (birthday && !seen(`${birthday.key}-card`)) setModal(true);
    if (bar && !seen(`${bar.key}-bar`)) setBarHidden(false);
  }, [birthday, bar]);
  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!ready || !bar) return null;
  const close = () => { setModal(false); if (birthday) markSeen(`${birthday.key}-card`); };
  const copy = async (code: string) => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };

  return (
    <>
      {!barHidden && (
        <div className="kth-keep kth-greet-bar relative overflow-hidden text-white" role="status">
          <div className="container-x flex min-h-11 items-center gap-3 py-2 pr-10 text-[13px]">
            {birthday ? <Cake size={17} className="shrink-0 text-[#f3d27a]" /> : <PartyPopper size={17} className="shrink-0 text-[#f3d27a]" />}
            <p className="min-w-0 flex-1 leading-snug">
              <b className="font-display tracking-wide">{bar.title}</b>{" "}
              <span className="text-white/80">{birthday ? (birthday.code ? <>Your birthday treat code is <button onClick={() => copy(birthday.code!)} className="font-mono font-bold text-[#f3d27a] underline decoration-dotted underline-offset-2">{birthday.code}</button>{copied && " (copied)"}</> : "Have a wonderful day!") : bar.message}</span>
            </p>
          </div>
          <button onClick={() => { setBarHidden(true); markSeen(`${bar.key}-bar`); }} aria-label="Dismiss" className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"><X size={16} /></button>
        </div>
      )}

      {modal && birthday && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="kth-bday-title">
          <div className="absolute inset-0 bg-navy-900/70 backdrop-blur-sm" onClick={close} />
          <div className="kth-keep kth-bday-card relative w-full max-w-md min-w-0 overflow-hidden rounded-[32px] px-6 py-8 text-center text-white shadow-2xl sm:p-10">
            <div className="kth-confetti" aria-hidden>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>
            <button onClick={close} aria-label="Close" className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"><X size={18} /></button>
            <div className="relative z-10">
              <span className="mx-auto grid size-16 place-items-center rounded-full border border-[#f3d27a]/40 bg-white/5 text-[#f3d27a]"><Crown size={30} strokeWidth={1.5} /></span>
              <p className="mt-5 font-display text-[11px] font-bold tracking-[0.3em] text-[#f3d27a] uppercase">King&apos;s Tech Haven</p>
              <h2 id="kth-bday-title" className="h-display mt-2 text-[28px] break-words text-white sm:text-4xl">{birthday.title}</h2>
              <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-white/80">{birthday.message}</p>
              {birthday.code && (
                <div className="mx-auto mt-6 max-w-xs rounded-2xl border border-[#f3d27a]/30 bg-white/5 p-4">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase">Your birthday treat</p>
                  <button onClick={() => copy(birthday.code!)} className="mt-1 inline-flex items-center gap-2 font-mono text-xl font-bold tracking-widest text-[#f3d27a]">{birthday.code} {copied ? <Check size={16} /> : <Copy size={15} />}</button>
                  {birthday.treat && <p className="mt-1 text-xs text-white/60">{birthday.treat}. Enter it at checkout.</p>}
                </div>
              )}
              <div className="mt-7 flex justify-center gap-2">
                <Link href="/shop" onClick={close} className="btn btn-lg bg-white text-navy hover:bg-white">Treat yourself</Link>
                <button onClick={close} className="btn btn-lg text-white/80 hover:bg-white/10">Thank you</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
