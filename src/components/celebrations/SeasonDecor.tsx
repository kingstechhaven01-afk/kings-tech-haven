/** Light festive layer: a few slow snowflakes (CSS only, no images or scripts). Hidden for reduced motion. */
export function SeasonDecor({ theme }: { theme: string }) {
  if (theme !== "christmas") return null;
  return (
    <div className="kth-snow" aria-hidden>
      {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--x": `${(i * 61) % 100}%`, "--d": `${11 + ((i * 7) % 9)}s`, "--delay": `${-((i * 13) % 17)}s`, "--s": `${3 + (i % 4)}px` } as React.CSSProperties} />)}
    </div>
  );
}
