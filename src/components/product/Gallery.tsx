"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const list = images.length ? images : [{ url: "/products/laptop-silver.svg", alt: name }];
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {list.length > 1 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto md:flex-col">
          {list.map((im, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i} className={`relative size-16 shrink-0 rounded-xl border-2 bg-cloud sm:size-20 ${n === i ? "border-blue" : "border-transparent hover:border-line"}`}>
              <Image src={im.url} alt="" fill sizes="80px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-square min-w-0 flex-1 cursor-zoom-in overflow-hidden rounded-[24px] border border-line bg-gradient-to-br from-cloud to-white"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        <Image src={list[i].url} alt={list[i].alt ?? name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-8 transition-transform duration-200" style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
      </div>
    </div>
  );
}
