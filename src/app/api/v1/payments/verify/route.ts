import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { receiptToken } from "@/lib/auth";
import { verifyPayment } from "@/lib/payments";
import { markOrderPaid, markPaymentFailed } from "@/lib/services/orders";

/** Called after the customer returns from Paystack/Flutterwave. We ask the provider directly; nothing from the browser is trusted. */
export const POST = route(async (req) => {
  const { provider, reference } = await body(req, z.object({ provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]), reference: z.string().min(5).max(80) }));
  const order = await db.order.findUnique({ where: { paymentReference: reference } });
  if (!order) throw new ApiError(404, "Payment reference not recognised");
  if (order.paymentStatus === "PAID") return ok({ orderNumber: order.orderNumber, receipt: receiptToken(order.orderNumber), paid: true });
  const v = await verifyPayment(provider, reference);
  if (!v.paid) {
    await markPaymentFailed(order.id, provider);
    return ok({ orderNumber: order.orderNumber, receipt: receiptToken(order.orderNumber), paid: false });
  }
  await markOrderPaid(order.id, v.amount, provider, v.providerRef);
  return ok({ orderNumber: order.orderNumber, receipt: receiptToken(order.orderNumber), paid: true });
});
