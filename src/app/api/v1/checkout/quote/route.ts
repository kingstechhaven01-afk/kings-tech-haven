import { body, ok, route } from "@/lib/api";
import { quote } from "@/lib/services/pricing";
import { quoteSchema } from "@/lib/validation";

/** Live totals for the cart/checkout: prices, promo code, delivery fee by location, King Points. */
export const POST = route(async (req, { user }) => ok(await quote({ ...(await body(req, quoteSchema)), userId: user?.id ?? null })));
