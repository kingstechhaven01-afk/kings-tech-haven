import { ApiError, ok, route } from "@/lib/api";
import { getBookingByReference } from "@/lib/services/bookings";

/** A booking by its reference (the reference itself is the customer's key, like a ticket number). */
export const GET = route<{ reference: string }>(async (_req, { params }) => {
  const b = await getBookingByReference(params.reference);
  if (!b) throw new ApiError(404, "Booking not found");
  return ok(b);
});
