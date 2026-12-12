import { ok, route } from "@/lib/api";
import { listServices, servicePriceLabel } from "@/lib/services/bookings";
import { SERVICE_CATEGORY_LABEL } from "@/lib/constants";

/** Public list of bookable services (website + apps). */
export const GET = route(async () => {
  const services = await listServices();
  return ok(services.map((s) => ({ ...s, priceLabel: servicePriceLabel(s), categoryLabel: SERVICE_CATEGORY_LABEL[s.category] ?? s.category })));
});
