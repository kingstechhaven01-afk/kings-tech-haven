import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { receiptToken } from "@/lib/auth";
import { paymentConfig } from "@/lib/payments";
import { markOrderPaid, markPaymentFailed } from "@/lib/services/orders";

/** DEVELOPMENT ONLY. Lets you test checkout without real payment keys. Disabled in production. */
export const POST = route(async (req) => {
  if (!paymentConfig().simulator) throw new ApiError(404, "Not found");
  const { reference, outcome } = await body(req, z.object({ reference: z.string(), outcome: z.enum(["success", "fail"]) }));
  const order = await db.order.findUnique({ where: { paymentReference: reference } });
  if (!order) throw new ApiError(404, "Unknown reference");
  if (outcome === "success") await markOrderPaid(order.id, order.total, `${order.paymentMethod} (TEST SIMULATOR)`);
  else await markPaymentFailed(order.id, `${order.paymentMethod} (TEST SIMULATOR)`);
  return ok({ orderNumber: order.orderNumber, receipt: receiptToken(order.orderNumber), paid: outcome === "success" });
});
