import { body, ok, route } from "@/lib/api";
import { quote } from "@/lib/services/pricing";
import { quoteSchema } from "@/lib/validation";

/** Live totals for the cart/checkout: prices, promo code, delivery fee by location. */
export const POST = route(async (req) => ok(await quote(await body(req, quoteSchema))));
