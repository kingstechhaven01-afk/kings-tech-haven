import { z } from "zod";
import { body, ok, route } from "@/lib/api";
import { startDepositPayment } from "@/lib/services/bookings";

/** Starts the optional online deposit. Returns a hosted payment page URL. */
export const POST = route<{ reference: string }>(async (req, { params }) => {
  const { provider } = await body(req, z.object({ provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]).optional() }));
  return ok(await startDepositPayment(params.reference.toUpperCase(), provider));
});
