import type { ReactNode } from "react";

export function AdminTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold">{title}</h1>{subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white ${className}`}>
      {title && <div className="flex items-center justify-between border-b border-line px-5 py-3.5"><h2 className="font-display text-[13px] font-extrabold tracking-wide uppercase">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export const th = "px-4 py-3 text-left text-[11px] font-bold tracking-wide text-muted uppercase";
export const td = "px-4 py-3 align-middle";
