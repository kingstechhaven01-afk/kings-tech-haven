"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Bell, Crown, Gift, TrendingDown } from "lucide-react";
import { api } from "@/lib/client";

type Item = { id: string; type: string; title: string; body: string | null; href: string | null; readAt: string | Date | null; createdAt: string | Date };
const ICON: Record<string, React.ReactNode> = { PRICE_DROP: <TrendingDown size={16} />, POINTS: <Crown size={16} />, REFERRAL: <Gift size={16} /> };

/** Latest alerts on the account page; marks them read once seen. */
export function AlertsList({ items }: { items: Item[] }) {
  const unread = items.filter((i) => !i.readAt).map((i) => i.id);
  useEffect(() => {
    if (unread.length) api("/me/notifications", { method: "POST", json: { ids: unread } }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">No alerts yet. Save items to your wishlist and we&apos;ll tell you when prices drop.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((n) => {
        const inner = (
          <>
            <span className={`grid size-9 shrink-0 place-items-center rounded-full ${n.type === "PRICE_DROP" ? "bg-emerald-50 text-emerald-700" : "bg-violet-50 text-violet"}`}>{ICON[n.type] ?? <Bell size={16} />}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-navy">{n.title}{!n.readAt && <span className="ml-2 inline-block size-2 rounded-full bg-blue align-middle" aria-label="new" />}</span>{n.body && <span className="block text-xs text-muted">{n.body}</span>}</span>
          </>
        );
        return <li key={n.id}>{n.href ? <Link href={n.href} className="flex items-center gap-3 py-3 hover:opacity-80">{inner}</Link> : <div className="flex items-center gap-3 py-3">{inner}</div>}</li>;
      })}
    </ul>
  );
}
