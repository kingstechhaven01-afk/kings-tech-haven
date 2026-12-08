"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "../store/StoreProvider";

export function ReviewForm({ slug }: { slug: string }) {
  const { user, toast } = useStore();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!user) return <p className="text-sm text-muted"><Link href={`/login?next=/product/${slug}%23reviews`} className="font-semibold text-blue">Sign in</Link> to write a review.</p>;
  return (
    <form
      className="card space-y-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          await api(`/products/${slug}/reviews`, { method: "POST", json: { rating, title: title || undefined, body: text } });
          toast({ title: "Thanks for your review!", tone: "success" });
          setTitle("");
          setText("");
          router.refresh();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3 className="font-display text-sm font-extrabold uppercase">Write a review</h3>
      <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>
            <Star size={24} className={n <= rating ? "text-amber-400" : "text-line"} fill="currentColor" strokeWidth={0} />
          </button>
        ))}
      </div>
      <input className="input" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} aria-label="Review title" />
      <textarea className="input min-h-24" placeholder="What did you like or dislike?" value={text} onChange={(e) => setText(e.target.value)} required minLength={10} aria-label="Review" />
      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="btn-primary">{busy ? "Posting…" : "Post review"}</button>
    </form>
  );
}
