import { ApiError, body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { trackSchema } from "@/lib/validation";
import { getOrderForTracking } from "@/lib/services/orders";

export const POST = route(async (req) => {
  rateLimit(`track:${clientIp(req)}`, 20, 10 * 60_000);
  const input = await body(req, trackSchema);
  const order = await getOrderForTracking(input.orderNumber, input.contact);
  if (!order) throw new ApiError(404, "We couldn't find an order with those details. Check the order number and the email or phone you used.");
  return ok(order);
});
