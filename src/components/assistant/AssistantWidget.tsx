"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, Send, ShoppingCart, Sparkles, X } from "lucide-react";
import { api } from "@/lib/client";
import { formatNaira } from "@/lib/format";
import { useStore } from "@/components/store/StoreProvider";

type Product = { id: string; name: string; slug: string; price: number; compareAtPrice: number | null; stock: number; images: { url: string }[] };
type Msg = { role: "user" | "assistant"; content: string; products?: Product[] };
type Reply = { reply: string; products: Product[]; suggestions: string[]; mode: "ai" | "basic" };

const KEY = "kth_assistant_v1";
const GREETING: Msg = {
  role: "assistant",
  content: "Hi! I'm **King AI** 👑 your personal gadget adviser. Tell me what you need and your budget, and I'll pick the best options from our store.",
};
const STARTERS = ["Best phone under ₦300k", "Laptop for school", "Gaming setup ideas", "Delivery fees"];

/** Renders **bold**, "- " bullets and store links (/product/..., https://...) in assistant replies. */
function RichText({ text }: { text: string }) {
  const inline = (line: string) => {
    const parts: ReactNode[] = [];
    const re = /(\*\*[^*]+\*\*)|(https?:\/\/[^\s)]+)|((?<![\w.])\/[a-z0-9][a-z0-9\-/]*[a-z0-9])/gi;
    let last = 0;
    for (const m of line.matchAll(re)) {
      if (m.index! > last) parts.push(line.slice(last, m.index));
      const t = m[0];
      if (m[1]) parts.push(<strong key={m.index}>{t.slice(2, -2)}</strong>);
      else if (m[2]) parts.push(<a key={m.index} href={t} target="_blank" rel="noopener" className="font-semibold text-blue underline">{t.replace(/^https?:\/\//, "")}</a>);
      else parts.push(<Link key={m.index} href={t} className="font-semibold text-blue underline">{t}</Link>);
      last = m.index! + t.length;
    }
    parts.push(line.slice(last));
    return parts;
  };
  const lines = text.split("\n").filter((l, i, a) => l.trim() || (i > 0 && a[i - 1].trim()));
  return (
    <>
      {lines.map((l, i) =>
        /^\s*[-*•]\s+/.test(l) ? (
          <div key={i} className="flex gap-2 pl-1"><span className="text-violet">•</span><span>{inline(l.replace(/^\s*[-*•]\s+/, ""))}</span></div>
        ) : l.trim() ? (
          <p key={i} className="[&+p]:mt-2">{inline(l)}</p>
        ) : (
          <Fragment key={i}><div className="h-1.5" /></Fragment>
        ),
      )}
    </>
  );
}

export function AssistantWidget() {
  const pathname = usePathname();
  const { addToCart } = useStore();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [suggestions, setSuggestions] = useState(STARTERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) setMsgs(JSON.parse(saved));
    } catch {}
    // A gentle "ask me" bubble once per visit, after the shopper has looked around a little.
    if (!sessionStorage.getItem(KEY + ":nudged")) {
      const t = setTimeout(() => setNudge(true), 12_000);
      return () => clearTimeout(t);
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30)));
    } catch {}
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);
  useEffect(() => {
    if (open) {
      setNudge(false);
      sessionStorage.setItem(KEY + ":nudged", "1");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string>).detail;
      if (q) void send(q);
    };
    window.addEventListener("kth:assistant", onOpen);
    return () => window.removeEventListener("kth:assistant", onOpen);
  });

  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const r = await api<Reply>("/assistant", {
        method: "POST",
        json: { messages: next.filter((m) => m !== GREETING).slice(-12).map(({ role, content }) => ({ role, content })) },
      });
      setMsgs((m) => [...m, { role: "assistant", content: r.reply, products: r.products }]);
      setSuggestions(r.suggestions);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: (e as Error).message || "Sorry, I couldn't answer just now. Please try again or WhatsApp us." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <div className="fixed right-4 bottom-36 z-30 flex items-center gap-2 md:right-6 md:bottom-22">
          {nudge && (
            <button onClick={() => setOpen(true)} className="animate-[kth-pop_.35s_ease-out] rounded-2xl rounded-br-sm bg-white px-3.5 py-2 text-left text-xs font-medium text-ink shadow-xl ring-1 ring-line">
              Need help choosing? <span className="font-semibold text-blue">Ask King AI</span>
            </button>
          )}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open King AI shopping assistant"
            className="group relative grid size-13 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-white shadow-[0_10px_30px_-8px_rgba(114,0,255,.7)] transition hover:scale-105"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-violet/30 [animation-duration:2.5s]" />
            <Sparkles size={22} className="relative" />
          </button>
        </div>
      )}

      {open && (
        <div role="dialog" aria-label="King AI shopping assistant"
          className="fixed inset-0 z-50 flex flex-col bg-white md:inset-auto md:right-6 md:bottom-6 md:h-[min(620px,calc(100vh-48px))] md:w-[390px] md:overflow-hidden md:rounded-3xl md:shadow-2xl md:ring-1 md:ring-line">
          <header className="flex items-center gap-3 bg-gradient-to-r from-navy via-[#0b1a9c] to-violet px-4 py-3.5 text-white">
            <span className="grid size-10 place-items-center rounded-full bg-white/15"><Sparkles size={20} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold tracking-wide uppercase">King AI</p>
              <p className="flex items-center gap-1.5 text-[11px] text-white/75"><span className="size-1.5 rounded-full bg-emerald-400" />Shopping assistant · online</p>
            </div>
            <button onClick={() => { setMsgs([GREETING]); setSuggestions(STARTERS); }} className="rounded-full px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/10">New chat</button>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X size={20} /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f5f7ff] px-3.5 py-4 text-[13.5px] leading-relaxed">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={m.role === "user" ? "max-w-[85%] rounded-2xl rounded-br-sm bg-blue px-3.5 py-2.5 text-white" : "max-w-[92%] space-y-2"}>
                  {m.role === "user" ? m.content : (
                    <>
                      <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-ink shadow-sm ring-1 ring-line/70"><RichText text={m.content} /></div>
                      {!!m.products?.length && (
                        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                          {m.products.map((p) => (
                            <div key={p.id} className="w-40 shrink-0 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-line/70">
                              <Link href={`/product/${p.slug}`} onClick={() => window.innerWidth < 768 && setOpen(false)} className="block">
                                <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f3f5fb]">
                                  {p.images[0] && <Image src={p.images[0].url} alt={p.name} fill sizes="160px" className="object-contain p-2" />}
                                </div>
                                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-ink">{p.name}</p>
                              </Link>
                              <div className="mt-1 flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-navy">{formatNaira(p.price)}</span>
                                <button
                                  disabled={p.stock <= 0}
                                  onClick={() => addToCart({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.url ?? null })}
                                  className="grid size-8 place-items-center rounded-full bg-navy text-white hover:bg-blue disabled:bg-line"
                                  aria-label={`Add ${p.name} to cart`}
                                ><ShoppingCart size={14} /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-muted"><Loader2 size={14} className="animate-spin" />King AI is checking the store…</div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line bg-white px-3 pt-2.5 pb-[max(12px,env(safe-area-inset-bottom))]">
            <div className="mb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={busy} className="shrink-0 rounded-full border border-blue/25 bg-blue/5 px-3 py-1.5 text-xs font-medium text-blue hover:bg-blue/10">{s}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex items-center gap-2">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask about any gadget, price or delivery…" className="input h-11 flex-1 rounded-full" aria-label="Your question" />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-blue to-violet text-white disabled:opacity-40"><Send size={18} /></button>
            </form>
            <p className="mt-1.5 text-center text-[10.5px] text-muted">King AI can make mistakes. Prices and stock are always confirmed at checkout.</p>
          </div>
        </div>
      )}
    </>
  );
}

/** Opens the assistant from anywhere (e.g. a hero button), optionally asking a question straight away. */
export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent("kth:assistant", { detail: question }));
}
