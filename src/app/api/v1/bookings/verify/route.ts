import { z } from "zod";
import { ApiError, body, ok, route } from "@/lib/api";
import { confirmDeposit } from "@/lib/services/bookings";

export const POST = route(async (req) => {
  const { provider, reference } = await body(req, z.object({ provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]), reference: z.string().min(5).max(80) }));
  const b = await confirmDeposit(provider, reference);
  if (!b) throw new ApiError(404, "We couldn't find that payment.");
  return ok({ reference: b.reference, paid: b.depositStatus === "PAID" });
});
