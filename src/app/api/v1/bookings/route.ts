import { db } from "@/lib/db";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { bookingSchema } from "@/lib/validation";
import { createBooking, depositProviders } from "@/lib/services/bookings";

/** Book a service. Works for guests and signed-in customers (the booking then shows in their account). */
export const POST = route(async (req, { user }) => {
  rateLimit(`booking:${clientIp(req)}`, 8, 30 * 60_000);
  const input = await body(req, bookingSchema);
  const b = await createBooking(input, user?.id ?? null);
  return ok({ reference: b.reference, status: b.status, depositAmount: b.depositAmount, depositStatus: b.depositStatus, canPayOnline: b.depositAmount > 0 && depositProviders().length > 0 }, 201);
});

/** The signed-in customer's bookings, newest first. */
export const GET = route(async (_req, { user }) => {
  const rows = await db.serviceBooking.findMany({ where: { OR: [{ userId: user!.id }, { email: user!.email, userId: null }] }, orderBy: { createdAt: "desc" }, take: 50 });
  return ok(rows.map(({ adminNote: _a, paymentReference: _p, ...b }) => b));
}, { auth: "user" });
