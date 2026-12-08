import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageHeader({ title, intro, crumbs, children }: { title: string; intro?: ReactNode; crumbs?: { label: string; href?: string }[]; children?: ReactNode }) {
  return (
    <div className="brand-glow border-b border-line bg-cloud/60">
      <div className="container-x py-8 sm:py-10">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="mt-3 text-2xl font-extrabold uppercase tracking-wide sm:text-3xl">{title}</h1>
        {intro && <div className="mt-2 max-w-2xl text-sm text-muted sm:text-[15px]">{intro}</div>}
        {children}
      </div>
    </div>
  );
}
