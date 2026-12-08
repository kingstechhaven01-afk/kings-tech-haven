"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { CONDITION_LABEL } from "@/lib/constants";
import { formatNaira } from "@/lib/format";

type Opt = { value: string; label: string; count: number };
export type Facets = { brands: Opt[]; processors: Opt[]; ram: Opt[]; storage: Opt[]; conditions: Opt[]; price: { min: number; max: number } };

function useParamsEditor() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (mut: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(params.toString());
    mut(p);
    p.delete("page");
    start(() => router.replace(`${pathname}?${p.toString()}`, { scroll: false }));
  };
  return { params, set, pending };
}

function Group({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-4 last:border-0">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between font-display text-[12px] font-bold tracking-wide text-navy uppercase" aria-expanded={open}>
        {title}<ChevronDown size={15} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CheckList({ name, options, label }: { name: string; options: Opt[]; label?: (o: Opt) => string }) {
  const { params, set } = useParamsEditor();
  const selected = (params.get(name) ?? "").split(",").filter(Boolean);
  const [more, setMore] = useState(false);
  const shown = more ? options : options.slice(0, 7);
  return (
    <ul className="space-y-1.5">
      {shown.map((o) => {
        const on = selected.includes(o.value);
        return (
          <li key={o.value}>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm hover:bg-cloud">
              <input
                type="checkbox"
                checked={on}
                onChange={() => set((p) => {
                  const next = on ? selected.filter((x) => x !== o.value) : [...selected, o.value];
                  next.length ? p.set(name, next.join(",")) : p.delete(name);
                })}
                className="size-4 rounded accent-[#152CFF]"
              />
              <span className="flex-1 text-ink">{label ? label(o) : o.label}</span>
              <span className="text-xs text-muted">{o.count}</span>
            </label>
          </li>
        );
      })}
      {options.length > 7 && <li><button type="button" onClick={() => setMore(!more)} className="px-1 text-xs font-semibold text-blue">{more ? "Show less" : `Show ${options.length - 7} more`}</button></li>}
    </ul>
  );
}

function PriceRange({ min, max }: { min: number; max: number }) {
  const { params, set } = useParamsEditor();
  const [lo, setLo] = useState(params.get("min") ?? "");
  const [hi, setHi] = useState(params.get("max") ?? "");
  useEffect(() => { setLo(params.get("min") ?? ""); setHi(params.get("max") ?? ""); }, [params]);
  const presets = [[0, 200_000], [200_000, 500_000], [500_000, 1_000_000], [1_000_000, 2_000_000], [2_000_000, 0]].filter(([a]) => a <= max);
  return (
    <div>
      <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); set((p) => { lo ? p.set("min", lo) : p.delete("min"); hi ? p.set("max", hi) : p.delete("max"); }); }}>
        <input inputMode="numeric" aria-label="Minimum price" placeholder={`₦${min.toLocaleString()}`} value={lo} onChange={(e) => setLo(e.target.value.replace(/\D/g, ""))} className="input px-2.5 py-2 text-xs" />
        <span className="text-muted">–</span>
        <input inputMode="numeric" aria-label="Maximum price" placeholder={`₦${max.toLocaleString()}`} value={hi} onChange={(e) => setHi(e.target.value.replace(/\D/g, ""))} className="input px-2.5 py-2 text-xs" />
        <button className="btn-dark btn-sm h-9 shrink-0">Go</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {presets.map(([a, b]) => (
          <button key={a} type="button" onClick={() => set((p) => { a ? p.set("min", String(a)) : p.delete("min"); b ? p.set("max", String(b)) : p.delete("max"); })} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-ink hover:border-blue hover:text-blue">
            {b ? `${a ? formatNaira(a) : "Under"}${a ? " – " : " "}${formatNaira(b)}` : `${formatNaira(a)}+`}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ name, label }: { name: string; label: string }) {
  const { params, set } = useParamsEditor();
  const on = params.get(name) === "1";
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-sm">
      {label}
      <input type="checkbox" checked={on} onChange={() => set((p) => (on ? p.delete(name) : p.set(name, "1")))} className="size-4 accent-[#152CFF]" />
    </label>
  );
}

function FilterBody({ facets, hideBrands }: { facets: Facets; hideBrands?: boolean }) {
  return (
    <>
      <Group title="Availability"><Toggle name="stock" label="In stock only" /><Toggle name="sale" label="On sale" /></Group>
      <Group title="Price"><PriceRange min={facets.price.min} max={facets.price.max} /></Group>
      {!hideBrands && facets.brands.length > 1 && <Group title="Brand"><CheckList name="brand" options={facets.brands} /></Group>}
      {facets.processors.length > 1 && <Group title="Processor"><CheckList name="processor" options={facets.processors} /></Group>}
      {facets.ram.length > 1 && <Group title="RAM"><CheckList name="ram" options={facets.ram} /></Group>}
      {facets.storage.length > 1 && <Group title="Storage"><CheckList name="storage" options={facets.storage} /></Group>}
      {facets.conditions.length > 1 && <Group title="Condition"><CheckList name="condition" options={facets.conditions} label={(o) => CONDITION_LABEL[o.value] ?? o.label} /></Group>}
    </>
  );
}

export function Filters({ facets }: { facets: Facets }) {
  return <aside aria-label="Filters" className="hidden lg:block"><div className="card sticky top-36 px-5 py-1"><FilterBody facets={facets} /></div></aside>;
}

export function MobileFilters({ facets, activeCount }: { facets: Facets; activeCount: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline btn-sm h-10 lg:hidden"><SlidersHorizontal size={15} /> Filters{activeCount > 0 && <span className="rounded-full bg-blue px-1.5 text-[10px] text-white">{activeCount}</span>}</button>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] animate-fade-up flex-col rounded-t-3xl bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-display font-extrabold uppercase">Filters</h2><button onClick={() => setOpen(false)} aria-label="Close filters" className="grid size-9 place-items-center rounded-full hover:bg-cloud"><X size={18} /></button></div>
            <div className="flex-1 overflow-y-auto px-5"><FilterBody facets={facets} /></div>
            <div className="border-t border-line p-4"><button onClick={() => setOpen(false)} className="btn-primary w-full">Show results</button></div>
          </div>
        </div>
      )}
    </>
  );
}

export function SortSelect({ options }: { options: readonly { value: string; label: string }[] }) {
  const { params, set, pending } = useParamsEditor();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Sort by</span>
      <select value={params.get("sort") ?? "featured"} onChange={(e) => set((p) => p.set("sort", e.target.value))} className={`input h-10 w-auto py-0 pr-8 ${pending ? "opacity-60" : ""}`} aria-label="Sort products">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function ActiveFilters() {
  const { params, set } = useParamsEditor();
  const chips: { key: string; value?: string; label: string }[] = [];
  for (const k of ["brand", "processor", "ram", "storage", "condition"]) for (const v of (params.get(k) ?? "").split(",").filter(Boolean)) chips.push({ key: k, value: v, label: k === "ram" ? `${v}GB RAM` : k === "storage" ? (Number(v) >= 1024 ? `${Number(v) / 1024}TB` : `${v}GB`) : k === "condition" ? CONDITION_LABEL[v] ?? v : v.replace(/-/g, " ") });
  if (params.get("min") || params.get("max")) chips.push({ key: "price", label: `${params.get("min") ? formatNaira(+params.get("min")!) : "₦0"} – ${params.get("max") ? formatNaira(+params.get("max")!) : "any"}` });
  if (params.get("stock") === "1") chips.push({ key: "stock", label: "In stock" });
  if (params.get("sale") === "1") chips.push({ key: "sale", label: "On sale" });
  if (!chips.length) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button key={c.key + c.value} onClick={() => set((p) => {
          if (c.key === "price") { p.delete("min"); p.delete("max"); return; }
          if (!c.value) return p.delete(c.key);
          const next = (p.get(c.key) ?? "").split(",").filter((x) => x && x !== c.value);
          next.length ? p.set(c.key, next.join(",")) : p.delete(c.key);
        })} className="chip capitalize hover:bg-blue hover:text-white">{c.label} <X size={12} /></button>
      ))}
      <button onClick={() => set((p) => { for (const k of ["brand", "processor", "ram", "storage", "condition", "min", "max", "stock", "sale"]) p.delete(k); })} className="text-xs font-semibold text-muted underline hover:text-blue">Clear all</button>
    </div>
  );
}
