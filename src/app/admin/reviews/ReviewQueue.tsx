"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Check, EyeOff, Loader2, MessageSquareReply, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "@/components/store/StoreProvider";
import { Stars } from "@/components/ui/Stars";
import { ReviewPhotos } from "@/components/product/ReviewPhotos";
import { formatDate } from "@/lib/format";

type Item = {
  id: string; name: string; email: string | null; rating: number; title: string | null; body: string; images: string[]; isVerifiedBuyer: boolean;
  adminReply: string | null; pointsAwarded: number; createdAt: string; product: { name: string; slug: string }; status: string;
};

export function ReviewQueue({ items }: { items: Item[] }) {
  const router = useRouter();
  const { toast } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [replying, setReplying] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  async function act(id: string, fn: () => Promise<unknown>, msg: string) {
    setBusy(id);
    try { await fn(); toast({ title: msg, tone: "success" }); router.refresh(); }
    catch (e) { toast({ title: "Couldn't update", body: (e as Error).message, tone: "error" }); }
    finally { setBusy(null); }
  }
  const patch = (id: string, json: object) => api(`/admin/reviews/${id}`, { method: "PATCH", json });

  if (!items.length) return <p className="rounded-2xl border border-line bg-white p-10 text-center text-sm text-muted">Nothing here right now.</p>;
  return (
    <ul className="grid gap-4 xl:grid-cols-2">
      {items.map((r) => (
        <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/product/${r.product.slug}#reviews`} target="_blank" className="line-clamp-1 text-sm font-bold text-blue">{r.product.name}</Link>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">{r.name}{r.email && ` · ${r.email}`} · {formatDate(r.createdAt)}
                {r.isVerifiedBuyer ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700"><BadgeCheck size={12} /> Verified buyer</span> : <span className="rounded-full bg-cloud px-2 py-0.5 font-semibold">Not a buyer (no points)</span>}
                {r.pointsAwarded > 0 && <span className="rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet">+{r.pointsAwarded} pts given</span>}
              </p>
            </div>
            <Stars value={r.rating} size={14} />
          </div>
          {r.title && <p className="mt-3 font-semibold text-navy">{r.title}</p>}
          <p className="mt-1 text-sm whitespace-pre-line text-ink">{r.body}</p>
          {r.images.length > 0 && <div className="mt-3"><ReviewPhotos photos={r.images} size={88} /></div>}
          {r.adminReply && replying !== r.id && <p className="mt-3 rounded-xl bg-cloud px-3 py-2 text-sm"><b className="text-navy">Your reply:</b> {r.adminReply}</p>}
          {replying === r.id && (
            <div className="mt-3 space-y-2">
              <textarea className="input min-h-20" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Thank the customer or answer their question. This is shown publicly under the review." maxLength={1000} />
              <div className="flex gap-2">
                <button className="btn-primary btn-sm" disabled={busy === r.id} onClick={() => act(r.id, () => patch(r.id, { adminReply: reply }), "Reply saved").then(() => setReplying(null))}>Save reply</button>
                <button className="btn-ghost btn-sm" onClick={() => setReplying(null)}>Cancel</button>
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {busy === r.id && <Loader2 size={18} className="animate-spin self-center text-muted" />}
            {r.status !== "APPROVED" && <button disabled={!!busy} onClick={() => act(r.id, () => patch(r.id, { status: "APPROVED" }), r.isVerifiedBuyer ? "Approved: points sent to the customer" : "Approved: review is live")} className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-700"><Check size={14} /> Approve</button>}
            {r.status !== "REJECTED" && <button disabled={!!busy} onClick={() => act(r.id, () => patch(r.id, { status: "REJECTED" }), "Review hidden")} className="btn-outline btn-sm"><EyeOff size={14} /> Hide</button>}
            <button disabled={!!busy} onClick={() => { setReplying(r.id); setReply(r.adminReply ?? ""); }} className="btn-outline btn-sm"><MessageSquareReply size={14} /> {r.adminReply ? "Edit reply" : "Reply"}</button>
            <button disabled={!!busy} onClick={() => { if (window.confirm("Delete this review and its photos for good?")) act(r.id, () => api(`/admin/reviews/${r.id}`, { method: "DELETE" }), "Review deleted"); }} className="btn-ghost btn-sm text-danger"><Trash2 size={14} /> Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
