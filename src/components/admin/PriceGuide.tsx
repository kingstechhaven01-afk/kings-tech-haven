import { db } from "@/lib/db";
import { formatNaira } from "@/lib/format";

/** Admin-only box: today's market price and the lowest price to accept when a customer negotiates. */
export async function PriceGuide({ productId, price }: { productId: string; price: number }) {
  const g = await db.productPricing.findUnique({ where: { productId } });
  if (!g) return null;
  const profitAtList = price - g.marketPrice;
  const target = g.marketPrice + 100_000;
  return (
    <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-semibold">Price guide (only admins see this)</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-4">
        <div><span className="block text-xs opacity-70">Market price</span><b>{formatNaira(g.marketPrice)}</b>{g.isEstimate && <span className="ml-1 text-xs">(estimate)</span>}</div>
        <div><span className="block text-xs opacity-70">Your listed price</span><b>{formatNaira(price)}</b> <span className="text-xs">(+{formatNaira(profitAtList)})</span></div>
        <div><span className="block text-xs opacity-70">Aim to close at or above</span><b>{formatNaira(Math.min(target, price))}</b></div>
        <div><span className="block text-xs opacity-70">Lowest to accept</span><b className="text-red-700">{formatNaira(g.floorPrice)}</b></div>
      </div>
      <p className="mt-2 text-xs opacity-80">
        Source: {g.source ?? "not recorded"} · checked {g.checkedAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}.
        Bulk orders (schools, offices, churches): quote per unit between the lowest price and the listed price.
      </p>
    </div>
  );
}
