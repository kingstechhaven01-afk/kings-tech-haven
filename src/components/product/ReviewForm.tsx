"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Camera, Crown, Loader2, Star, X } from "lucide-react";
import { api } from "@/lib/client";
import { useStore } from "../store/StoreProvider";

/** Phone photos are big: shrink to max 1280px JPEG (~150KB) before upload, so they load fast and stay free to store. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "review.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // the server checks the file anyway
  }
}

export function ReviewForm({ slug, reviewPoints = 0, photoPoints = 0 }: { slug: string; reviewPoints?: number; photoPoints?: number }) {
  const { user, toast } = useStore();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | "PENDING" | "APPROVED">(null);

  if (!user) return <p className="text-sm text-muted"><Link href={`/login?next=/product/${slug}%23reviews`} className="font-semibold text-blue">Sign in</Link> to write a review{photoPoints ? ` and earn up to ${reviewPoints + photoPoints} King Points` : ""}.</p>;
  if (done)
    return (
      <div className="card p-5 text-sm">
        <p className="font-semibold text-navy">Thank you for your review! 🙏</p>
        <p className="mt-1 text-muted">{done === "PENDING" ? "It will appear here once our team has checked it (usually within a day)." : "It's now live on this page."} Verified buyers earn King Points when their review is published.</p>
      </div>
    );

  async function addPhotos(list: FileList | null) {
    if (!list?.length) return;
    const room = 3 - photos.length;
    if (room <= 0) return setError("You can add up to 3 photos.");
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      for (const f of [...list].slice(0, room)) form.append("files", await shrink(f));
      const res = await api<{ urls: string[] }>("/uploads/review-photos", { method: "POST", body: form });
      setPhotos((p) => [...p, ...res.urls].slice(0, 3));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <form
      className="card space-y-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const r = await api<{ status: "PENDING" | "APPROVED" }>(`/products/${slug}/reviews`, { method: "POST", json: { rating, title: title || undefined, body: text, images: photos } });
          toast({ title: "Thanks for your review!", tone: "success" });
          setDone(r.status);
          router.refresh();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3 className="font-display text-sm font-extrabold uppercase">Write a review</h3>
      {(reviewPoints > 0 || photoPoints > 0) && <p className="flex items-center gap-1.5 text-xs font-semibold text-violet"><Crown size={13} /> Bought it from us? Earn {reviewPoints} points, or {reviewPoints + photoPoints} with a photo.</p>}
      <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>
            <Star size={24} className={n <= rating ? "text-amber-400" : "text-line"} fill="currentColor" strokeWidth={0} />
          </button>
        ))}
      </div>
      <input className="input" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} aria-label="Review title" />
      <textarea className="input min-h-24" placeholder="What did you like or dislike?" value={text} onChange={(e) => setText(e.target.value)} required minLength={10} aria-label="Review" />

      <div className="flex flex-wrap items-center gap-2">
        {photos.map((src) => (
          <span key={src} className="kth-keep relative size-16 overflow-hidden rounded-xl border border-line bg-cloud">
            <Image src={src} alt="Your photo" fill sizes="64px" className="object-cover" />
            <button type="button" onClick={() => setPhotos((p) => p.filter((x) => x !== src))} className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-navy/80 text-white" aria-label="Remove photo"><X size={12} /></button>
          </span>
        ))}
        {photos.length < 3 && (
          <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="flex size-16 flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-dashed border-line text-[10px] font-semibold text-muted transition hover:border-blue hover:text-blue">
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />} {uploading ? "Uploading" : "Add photo"}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
        <span className="text-[11px] text-muted">Up to 3 photos of your gadget</span>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy || uploading} className="btn-primary">{busy ? "Posting…" : "Post review"}</button>
    </form>
  );
}
