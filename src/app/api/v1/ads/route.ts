import { ok, route } from "@/lib/api";
import { getAds, getSponsoredProducts } from "@/lib/services/ads";
import { AD_SLOTS } from "@/lib/constants";

/** Live sponsored placements for apps: ?slot=HOME_TOP|HOME_MIDDLE|CATEGORY_BANNER|PRODUCT_BOOST&category=slug */
export const GET = route(async (req) => {
  const sp = new URL(req.url).searchParams;
  const slot = (AD_SLOTS as readonly string[]).includes(sp.get("slot") ?? "") ? sp.get("slot")! : "HOME_TOP";
  const category = sp.get("category") ?? undefined;
  if (slot === "PRODUCT_BOOST") return ok(await getSponsoredProducts({ category }));
  return ok(await getAds(slot as "HOME_TOP", { category, take: 2 }));
});
