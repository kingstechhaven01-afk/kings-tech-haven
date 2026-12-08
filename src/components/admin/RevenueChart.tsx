"use client";
import { useState } from "react";
import { formatNaira } from "@/lib/format";

/** Daily paid revenue: single series, so no legend; title names it. Hover/focus shows exact values; table view below for accessibility. */
export function RevenueChart({ data }: { data: { date: string; revenue: number; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const W = 760, H = 220, padL = 52, padB = 26, padT = 12;
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
  const step = (W - padL) / data.length;
  const bw = Math.min(24, step - 2);
  const y = (v: number) => H - padB - (v / nice) * (H - padB - padT);
  const ticks = [0, nice / 2, nice];
  const compact = (v: number) => (v >= 1e6 ? `₦${(v / 1e6).toFixed(v % 1e6 ? 1 : 0)}M` : v >= 1e3 ? `₦${Math.round(v / 1e3)}K` : `₦${v}`);
  const h = hover != null ? data[hover] : null;

  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Daily paid revenue">
          {ticks.map((t) => (
            <g key={t}><line x1={padL} x2={W} y1={y(t)} y2={y(t)} stroke="#e6e9f5" strokeWidth={1} /><text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="10.5" fill="#5b6190">{compact(t)}</text></g>
          ))}
          {data.map((d, i) => {
            const x = padL + i * step + (step - bw) / 2;
            const top = y(d.revenue);
            const hgt = H - padB - top;
            const r = Math.min(4, hgt);
            return (
              <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0} aria-label={`${d.date}: ${formatNaira(d.revenue)}, ${d.orders} orders`}>
                <rect x={padL + i * step} y={padT} width={step} height={H - padB - padT} fill={hover === i ? "#f4f6fc" : "transparent"} />
                {d.revenue > 0 && <path d={`M${x},${H - padB} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - padB} Z`} fill="#152CFF" opacity={hover == null || hover === i ? 1 : 0.55} />}
                {(i === 0 || i === data.length - 1 || (i % 7 === 0 && data.length - 1 - i > 3)) && <text x={padL + i * step + step / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#5b6190">{new Date(d.date).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</text>}
              </g>
            );
          })}
          <line x1={padL} x2={W} y1={H - padB} y2={H - padB} stroke="#c9cee3" strokeWidth={1} />
        </svg>
        {h && hover != null && (
          <div className="pointer-events-none absolute top-0 rounded-xl bg-navy px-3 py-2 text-xs text-white shadow-lg" style={{ left: `${Math.min(80, ((padL + hover * step) / W) * 100)}%` }}>
            <p className="font-semibold">{new Date(h.date).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" })}</p>
            <p>{formatNaira(h.revenue)} · {h.orders} order{h.orders === 1 ? "" : "s"}</p>
          </div>
        )}
      </div>
      <button onClick={() => setTable(!table)} className="mt-2 text-xs font-semibold text-blue">{table ? "Hide" : "Show"} data table</button>
      {table && (
        <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-line">
          <table className="w-full text-xs"><thead><tr className="bg-cloud"><th className="px-3 py-2 text-left">Date</th><th className="px-3 py-2 text-right">Revenue</th><th className="px-3 py-2 text-right">Orders</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.date} className="border-t border-line"><td className="px-3 py-1.5">{d.date}</td><td className="px-3 py-1.5 text-right">{formatNaira(d.revenue)}</td><td className="px-3 py-1.5 text-right">{d.orders}</td></tr>)}</tbody></table>
        </div>
      )}
    </div>
  );
}
