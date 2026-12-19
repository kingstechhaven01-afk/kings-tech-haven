"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const list = images.length ? images : [{ url: "/products/photo-pending.svg", alt: `Photo being sourced for ${name}` }];
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {list.length > 1 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto md:flex-col">
          {list.map((im, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i} className={`kth-keep relative size-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-ice transition sm:size-20 ${n === i ? "border-navy" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={im.url} alt="" fill sizes="80px" className="kth-photo object-contain p-2" />
            </button>
          ))}
        </div>
      )}
      <div
        className="kth-keep relative aspect-square min-w-0 flex-1 cursor-zoom-in overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_50%_35%,#ffffff,#eef0fb_75%)]"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        <Image key={i} src={list[i].url} alt={list[i].alt ?? name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="kth-photo animate-[kth-pop_.6s_var(--ease-out-expo)_both] object-contain p-10 transition-transform duration-200" style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
      </div>
    </div>
  );
}
