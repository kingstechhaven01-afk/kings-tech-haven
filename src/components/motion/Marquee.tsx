/** Endless, pause-on-hover ticker. Pure CSS. Children are rendered twice for a seamless loop. */
export function Marquee({ children, duration = 40, reverse = false, gap = "1rem", className = "" }: { children: React.ReactNode; duration?: number; reverse?: boolean; gap?: string; className?: string }) {
  return (
    <div className={`kth-marquee ${className}`} data-reverse={reverse || undefined} style={{ "--dur": `${duration}s`, "--gap": gap } as React.CSSProperties}>
      <div>{children}</div>
      <div aria-hidden>{children}</div>
    </div>
  );
}
