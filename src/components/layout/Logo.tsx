import Image from "next/image";
import Link from "next/link";

export function Logo({ tagline, inverted = false, compact = false }: { tagline?: string; inverted?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="King's Tech Haven home">
      <Image src="/brand/logo-mark.png" alt="" width={compact ? 26 : 34} height={compact ? 42 : 55} priority className="h-auto" />
      <span className={`flex flex-col border-l pl-2.5 leading-none ${inverted ? "border-white/25" : "border-navy/15"}`}>
        <span className={`font-display text-[19px] font-extrabold tracking-[0.02em] ${inverted ? "text-white" : "text-navy"} ${compact ? "text-[16px]" : ""}`}>KING&apos;S</span>
        <span className={`font-display text-[11.5px] font-bold tracking-[0.14em] ${inverted ? "text-white/90" : "text-navy"} ${compact ? "text-[10px]" : ""}`}>TECH HAVEN</span>
        {tagline && !compact && <span className={`mt-1 hidden text-[9.5px] font-semibold sm:block ${inverted ? "text-white/60" : "text-blue"}`}>{tagline}</span>}
      </span>
    </Link>
  );
}
