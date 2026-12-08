import { discountPercent, formatNaira } from "@/lib/format";

export function Price({ price, compareAt, size = "md" }: { price: number; compareAt?: number | null; size?: "sm" | "md" | "lg" }) {
  const off = discountPercent(price, compareAt);
  const cls = size === "lg" ? "text-3xl" : size === "sm" ? "text-sm" : "text-[15px]";
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`font-display font-extrabold text-navy ${cls}`}>{formatNaira(price)}</span>
      {off > 0 && (
        <>
          <span className={`text-muted line-through ${size === "lg" ? "text-base" : "text-xs"}`}>{formatNaira(compareAt!)}</span>
          {size === "lg" && <span className="chip bg-violet-50 text-violet">Save {formatNaira(compareAt! - price)}</span>}
        </>
      )}
    </span>
  );
}
