"use client";
import { useEffect, useState } from "react";

/** Cycles through words with a slot-machine flip. */
export function RotatingWord({ words, interval = 2200, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);
  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`} aria-live="polite">
      <span key={i} className="inline-block animate-[kth-flip-in_.6s_var(--ease-out-expo)_both]">{words[i]}</span>
    </span>
  );
}
