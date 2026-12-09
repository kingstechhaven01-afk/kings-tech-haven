"use client";
import { Sparkles } from "lucide-react";
import { openAssistant } from "./AssistantWidget";

const ASKS = ["Best phone under ₦300k", "Laptop for coding under ₦800k", "Which iPhone should I buy?", "Gift ideas under ₦50k"];

/** Home-page invitation to chat with King AI. */
export function AskAiBanner() {
  return (
    <section className="container-x pt-8">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-navy via-[#0a1694] to-violet p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -top-16 -right-10 size-64 rounded-full bg-violet/40 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase"><Sparkles size={13} />New · King AI</p>
            <h2 className="font-display text-2xl font-extrabold text-white uppercase sm:text-3xl">Not sure what to buy? Just ask.</h2>
            <p className="mt-1.5 text-sm text-white/75">Our AI adviser knows every gadget in stock, its price and your delivery fee. Tell it your budget and what you need it for.</p>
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
