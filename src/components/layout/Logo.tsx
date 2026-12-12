import Image from "next/image";
import Link from "next/link";

export function Logo({ tagline, inverted = false, compact = false }: { tagline?: string; inverted?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="King's Tech Haven home">
      <span className="kth-logo-mark relative shrink-0">
        <Image src="/brand/logo-mark.png" alt="" width={compact ? 26 : 34} height={compact ? 42 : 55} priority className="h-auto" />
        {/* Santa cap, shown only while the Christmas season is on (see .kth-santa-cap in globals.css) */}
        <svg className="kth-santa-cap" viewBox="0 0 64 50" aria-hidden>
          <defs>
            <linearGradient id="kth-cap-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e8364a" /><stop offset="1" stopColor="#9b1426" /></linearGradient>
          </defs>
          <path d="M9 37 C 12 20, 24 7, 42 6 C 51 5.5, 57 10, 57 17 C 53 14, 47 14.5, 45 19 C 48 25, 52 30, 57 36 Z" fill="url(#kth-cap-red)" />
          <path d="M20 22 C 26 13, 34 9, 42 8.5" stroke="#fff" strokeOpacity=".28" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <rect x="4" y="33" width="57" height="12" rx="6" fill="#fff" />
          <rect x="4" y="33" width="57" height="12" rx="6" fill="none" stroke="#dfe3f3" strokeWidth="1" />
          <circle cx="57.5" cy="17" r="5.8" fill="#fff" stroke="#dfe3f3" strokeWidth="1" />
        </svg>
      </span>
      <span className={`flex flex-col border-l pl-2.5 leading-none ${inverted ? "border-white/25" : "border-navy/15"}`}>
        <span className={`font-display text-[19px] font-extrabold tracking-[0.02em] ${inverted ? "text-white" : "text-navy"} ${compact ? "text-[16px]" : ""}`}>KING&apos;S</span>
        <span className={`font-display text-[11.5px] font-bold tracking-[0.14em] ${inverted ? "text-white/90" : "text-navy"} ${compact ? "text-[10px]" : ""}`}>TECH HAVEN</span>
        {tagline && !compact && <span className={`mt-1 hidden text-[9.5px] font-semibold sm:block ${inverted ? "text-white/60" : "text-blue"}`}>{tagline}</span>}
      </span>
    </Link>
  );
}
