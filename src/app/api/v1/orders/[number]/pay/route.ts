import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { initializePayment, newPaymentReference, paymentConfig } from "@/lib/payments";
import { z } from "zod";

/** Retry an online payment for an unpaid order. Requires the order email for guests. */
export const POST = route<{ number: string }>(async (req, { params, user }) => {
  const { email, provider } = await body(req, z.object({ email: z.string().email().optional(), provider: z.enum(["PAYSTACK", "FLUTTERWAVE"]) }));
  const order = await db.order.findUnique({ where: { orderNumber: params.number } });
  if (!order || !(order.userId === user?.id || (email && email.toLowerCase() === order.email))) throw new ApiError(404, "Order not found");
  if (order.paymentStatus === "PAID") throw new ApiError(400, "This order is already paid.");
  if (order.status === "CANCELLED") throw new ApiError(400, "This order was cancelled.");
  const cfg = paymentConfig();
  const reference = newPaymentReference(order.orderNumber);
  await db.order.update({ where: { id: order.id }, data: { paymentReference: reference, paymentMethod: provider, paymentStatus: "PENDING" } });
  const live = provider === "PAYSTACK" ? cfg.paystack : cfg.flutterwave;
  if (!live && !cfg.simulator) throw new ApiError(400, "This payment method is not switched on yet.");
  const paymentUrl = live
    ? await initializePayment(provider, { reference, amount: order.total, email: order.email, name: order.fullName, phone: order.phone, orderNumber: order.orderNumber })
    : `/checkout/simulate?ref=${encodeURIComponent(reference)}`;
  return ok({ paymentUrl });
});
