"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Horizontal, snap-scrolling shelf with arrow buttons and a progress line (Apple Store style). */
export function RailScroller({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ start: true, end: false, p: 0, ratio: 1 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setState({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4, p: max > 0 ? el.scrollLeft / max : 0, ratio: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });
  const Btn = ({ dir, disabled }: { dir: number; disabled: boolean }) => (
    <button type="button" onClick={() => go(dir)} disabled={disabled} aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
      className="grid size-11 place-items-center rounded-full border border-line bg-white text-navy shadow-[var(--shadow-card)] transition hover:border-blue hover:bg-blue hover:text-white disabled:pointer-events-none disabled:opacity-30">
      {dir < 0 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
    </button>
  );
  return (
    <div>
      <div ref={ref} className="kth-rail scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pt-2 pb-6 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:px-8">{children}</div>
      <div className="flex items-center gap-4">
        <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-line">
          <div className="absolute inset-y-0 rounded-full bg-gradient-to-r from-blue to-violet transition-[left] duration-150" style={{ width: `${Math.max(12, state.ratio * 100)}%`, left: `${state.p * (100 - Math.max(12, state.ratio * 100))}%` }} />
        </div>
        <div className="hidden gap-2 sm:flex"><Btn dir={-1} disabled={state.start} /><Btn dir={1} disabled={state.end} /></div>
      </div>
    </div>
  );
}
