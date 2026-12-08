"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { formatNaira } from "@/lib/format";

type Suggestion = { name: string; slug: string; price: number; images: { url: string }[] };

export function SearchBox({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const boxRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) return setItems([]);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal });
        const json = await res.json();
        setItems(json.data ?? []);
        setActive(-1);
      } catch {}
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !boxRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    onDone?.();
    router.push(href);
  };

  return (
    <form
      ref={boxRef}
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        if (active >= 0 && items[active]) return go(`/product/${items[active].slug}`);
        if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <label htmlFor={`${listId}-input`} className="sr-only">Search products</label>
      <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
      <input
        id={`${listId}-input`}
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Search laptops, phones, accessories…"
        className="h-11 w-full rounded-full border border-line bg-cloud pr-24 pl-11 text-sm transition placeholder:text-muted/80 focus:border-blue focus:bg-white focus:ring-4 focus:ring-blue/10 focus:outline-none"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        enterKeyHint="search"
      />
      {q && (
        <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute top-1/2 right-[74px] -translate-y-1/2 p-1 text-muted hover:text-navy">
          <X size={15} />
        </button>
      )}
      <button type="submit" className="absolute top-1 right-1 bottom-1 rounded-full bg-blue px-4 text-xs font-semibold text-white hover:bg-blue-600">Search</button>

      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-2xl">
          {items.map((it, i) => (
            <li key={it.slug} role="option" aria-selected={i === active}>
              <Link href={`/product/${it.slug}`} onClick={() => { setOpen(false); onDone?.(); }} className={`flex items-center gap-3 rounded-xl px-2.5 py-2 ${i === active ? "bg-blue-50" : "hover:bg-cloud"}`}>
                <span className="relative size-11 shrink-0 rounded-lg bg-cloud">{it.images[0] && <Image src={it.images[0].url} alt="" fill sizes="44px" className="object-contain p-1" />}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{it.name}</span>
                <span className="text-sm font-bold text-navy">{formatNaira(it.price)}</span>
              </Link>
            </li>
          ))}
          <li>
            <button type="submit" className="w-full rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-blue hover:bg-cloud">See all results for “{q}”</button>
          </li>
        </ul>
      )}
    </form>
  );
}
