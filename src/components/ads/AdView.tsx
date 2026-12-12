"use client";
import { useEffect, useRef } from "react";

/**
 * Counts one "view" per ad per visit, only once at least half of it is on screen.
 * Views are batched so one request covers everything seen at once.
 */
let queue: string[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
function flush() {
  const ids = queue.splice(0, 10);
  timer = null;
  if (ids.length) fetch("/api/v1/ads/impressions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }), keepalive: true }).catch(() => {});
  if (queue.length) timer = setTimeout(flush, 800);
}

export function AdView({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const key = `kth-adv-${id}`;
    try { if (sessionStorage.getItem(key)) return; } catch { /* private mode */ }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
      queue.push(id);
      if (!timer) timer = setTimeout(flush, 800);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  return <div ref={ref} className={className}>{children}</div>;
}
