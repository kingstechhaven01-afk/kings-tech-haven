"use client";
import { Sparkles } from "lucide-react";
import { openAssistant } from "./AssistantWidget";

const ASKS = ["Best phone under ₦1m", "Laptop for coding under ₦800k", "Which iPhone should I buy?", "Laptop for school under ₦350k"];

/** Home-page invitation to chat with King AI. */
export function AskAiBanner() {
  return (
    <section className="container-x py-8" data-reveal>
      <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-[#0a1694] to-violet p-7 text-white sm:p-12" data-spotlight="dark">
        <div className="kth-grid-lines" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="glass mb-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold tracking-[0.25em] uppercase"><Sparkles size={13} />New · King AI</p>
            <h2 className="h-display text-3xl text-white sm:text-5xl">Not sure what to buy?<br />Just ask.</h2>
            <p className="mt-3 text-[15px] text-white/70">Our AI adviser knows every gadget in stock, its price and your delivery fee. Tell it your budget and what you need it for.</p>
          </div>
          <div className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
            {ASKS.map((q) => (
              <button key={q} onClick={() => openAssistant(q)} className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-medium ring-1 ring-white/20 transition hover:bg-white hover:text-navy">{q}</button>
            ))}
            <button onClick={() => openAssistant()} className="rounded-full bg-white px-4 py-2 text-xs font-bold text-navy transition hover:scale-105">Ask King AI →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
