import Link from "next/link";
import type { ReactNode } from "react";

export function EmptyState({ icon, title, body, cta }: { icon: ReactNode; title: string; body?: string; cta?: { href: string; label: string } }) {
  return (
    <div className="card brand-glow mx-auto flex max-w-lg flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-blue-50 text-blue">{icon}</div>
      <h2 className="text-xl font-extrabold">{title}</h2>
      {body && <p className="mt-2 text-sm text-muted">{body}</p>}
      {cta && <Link href={cta.href} className="btn-primary mt-6">{cta.label}</Link>}
    </div>
  );
}
