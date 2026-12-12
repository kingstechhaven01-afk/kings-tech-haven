import { ApiError, ok, route } from "@/lib/api";
import { getService, servicePriceLabel } from "@/lib/services/bookings";

export const GET = route<{ slug: string }>(async (_req, { params }) => {
  const s = await getService(params.slug);
  if (!s) throw new ApiError(404, "Service not found");
  return ok({ ...s, priceLabel: servicePriceLabel(s) });
});
