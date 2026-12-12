import { db } from "@/lib/db";
import { ApiError, body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { checkoutSchema } from "@/lib/validation";
import { createOrder } from "@/lib/services/orders";
import { initializePayment, newPaymentReference, paymentConfig } from "@/lib/payments";
import { receiptToken } from "@/lib/auth";
import { saveBirthday } from "@/lib/services/celebrations";

/** Place an order (website or mobile). Prices are recalculated on the server. */
export const POST = route(async (req, { user }) => {
  rateLimit(`order:${clientIp(req)}`, 15, 10 * 60_000);
  const input = await body(req, checkoutSchema);
  const cfg = paymentConfig();
  if (input.paymentMethod === "PAYSTACK" && !cfg.paystack && !cfg.simulator) throw new ApiError(400, "Paystack payments are not switched on yet. Please choose another method.");
  if (input.paymentMethod === "FLUTTERWAVE" && !cfg.flutterwave && !cfg.simulator) throw new ApiError(400, "Flutterwave payments are not switched on yet. Please choose another method.");

  const isPickup = input.deliveryMethod === "PICKUP";
  const order = await createOrder({
    ...input,
    city: isPickup ? input.city || "Benin City" : input.city,
    state: isPickup ? input.state || "Edo" : input.state,
    userId: user?.id ?? null,
    source: input.source ?? "WEB",
  });

  if (user && input.saveAddress && !isPickup) {
    const exists = await db.address.findFirst({ where: { userId: user.id, line1: input.addressLine1, city: input.city } });
    if (!exists) {
      const count = await db.address.count({ where: { userId: user.id } });
      await db.address.create({
        data: { userId: user.id, fullName: input.fullName, phone: input.phone, line1: input.addressLine1, line2: input.addressLine2, city: input.city, state: input.state, isDefault: count === 0 },
      });
    }
  }

  if (input.birthday)
    await saveBirthday({ ...input.birthday, email: input.email, userId: user?.id ?? null, name: input.fullName, phone: input.phone, source: "CHECKOUT" }).catch((e) => console.error("[birthday]", e));

  let paymentUrl: string | null = null;
  if (input.paymentMethod === "PAYSTACK" || input.paymentMethod === "FLUTTERWAVE") {
    const reference = newPaymentReference(order.orderNumber);
    await db.order.update({ where: { id: order.id }, data: { paymentReference: reference } });
    const live = input.paymentMethod === "PAYSTACK" ? cfg.paystack : cfg.flutterwave;
    if (live) {
      try {
        paymentUrl = await initializePayment(input.paymentMethod, { reference, amount: order.total, email: order.email, name: order.fullName, phone: order.phone, orderNumber: order.orderNumber });
      } catch (e) {
        console.error("[payment:init]", e);
        throw new ApiError(502, "We couldn't reach the payment provider. Your order is saved; please try paying again from the order page.", { orderNumber: order.orderNumber });
      }
    } else {
      paymentUrl = `/checkout/simulate?ref=${encodeURIComponent(reference)}`;
    }
  }

  return ok({ orderNumber: order.orderNumber, receipt: receiptToken(order.orderNumber), total: order.total, paymentMethod: order.paymentMethod, paymentUrl }, 201);
});

/** The signed-in customer's orders. */
export const GET = route(
  async (_req, { user }) =>
    ok(
      await db.order.findMany({
        where: { userId: user!.id },
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
    ),
  { auth: "user" },
);
