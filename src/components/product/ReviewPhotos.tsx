"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/** Customer photo thumbnails with a full-screen viewer. */
export function ReviewPhotos({ photos, size = 72, label = "Customer photo" }: { photos: string[]; size?: number; label?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, photos.length]);
  if (!photos.length) return null;
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {photos.map((src, i) => (
          <button key={src + i} type="button" onClick={() => setOpen(i)} className="kth-keep relative overflow-hidden rounded-xl border border-line bg-cloud transition hover:border-blue" style={{ width: size, height: size }} aria-label={`Open ${label.toLowerCase()} ${i + 1}`}>
            <Image src={src} alt={`${label} ${i + 1}`} fill sizes={`${size * 2}px`} className="object-cover" />
          </button>
        ))}
      </div>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <button className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close" onClick={() => setOpen(null)}><X size={22} /></button>
          {photos.length > 1 && <button className="absolute left-3 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + photos.length) % photos.length); }}><ChevronLeft size={22} /></button>}
          <div className="relative h-[80vh] w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <Image src={photos[open]} alt={`${label} ${open + 1}`} fill sizes="100vw" className="object-contain" />
          </div>
          {photos.length > 1 && <button className="absolute right-3 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }}><ChevronRight size={22} /></button>}
        </div>
      )}
    </>
  );
}
