/** Splits a line into words that rise in one after another (kinetic headline). */
export function Words({ text, start = 0, className = "", wordClassName = "" }: { text: string; start?: number; className?: string; wordClassName?: string }) {
  const words = text.split(" ");
  return (
    <span className={`kth-words ${className}`}>
      {words.map((w, i) => (
        <span key={i} className={wordClassName} style={{ "--w": start + i } as React.CSSProperties}>{w}{i < words.length - 1 ? "\u00a0" : ""}</span>
      ))}
    </span>
  );
}
