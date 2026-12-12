import { randomBytes } from "crypto";
import { db } from "../db";
import { ApiError } from "../api";
import { quote, type QuoteInput } from "./pricing";
import { sendOrderEmail } from "../mailer";
import { notifyOwnerOfOrder } from "../notify";
import { pushToPerson } from "../push";
import { ORDER_STATUS_LABEL } from "../constants";
import { getSettings } from "../settings";
import { redeemForOrder, reverseOrderRewards, settleOrderRewards } from "./loyalty";

export function newOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `KTH-${ymd}-${rand}`;
}

export type CheckoutInput = QuoteInput & {
  email: string;
  phone: string;
  fullName: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  deliveryMethod: "DELIVERY" | "PICKUP";
  deliveryNote?: string | null;
  paymentMethod: "PAYSTACK" | "FLUTTERWAVE" | "BANK_TRANSFER" | "PAY_ON_DELIVERY";
  userId?: string | null;
  source?: string;
  usePoints?: boolean;
};

export async function createOrder(input: CheckoutInput) {
  const q = await quote({ ...input, userId: input.userId ?? null, usePoints: !!input.usePoints && !!input.userId });
  if (q.lines.length === 0) throw new ApiError(400, "Your cart is empty.");
  const bad = q.lines.find((l) => l.problem);
  if (bad) throw new ApiError(409, `${bad.name}: ${bad.problem}. Please update your cart.`);
  if (input.couponCode && !q.couponCode) throw new ApiError(400, q.couponMessage ?? "Promo code is not valid.");

  if (input.paymentMethod === "PAY_ON_DELIVERY") {
    const settings = await getSettings();
    const allowed = settings.payOnDeliveryStates.split(",").map((s) => s.trim().toLowerCase());
    if (input.deliveryMethod !== "PICKUP" && !allowed.includes(input.state.trim().toLowerCase()))
      throw new ApiError(400, "Pay on delivery is only available for store pickup or in selected states.");
  }

  const orderNumber = newOrderNumber();
  const order = await db.$transaction(async (tx) => {
    // Reserve stock atomically: the update only succeeds if enough stock remains.
    for (const l of q.lines) {
      const res = await tx.product.updateMany({
        where: { id: l.productId, stock: { gte: l.quantity } },
        data: { stock: { decrement: l.quantity }, soldCount: { increment: l.quantity } },
      });
      if (res.count === 0) throw new ApiError(409, `${l.name} just sold out. Please update your cart.`);
    }
    if (q.couponId) await tx.coupon.update({ where: { id: q.couponId }, data: { usedCount: { increment: 1 } } });

    const isOffline = input.paymentMethod === "BANK_TRANSFER" || input.paymentMethod === "PAY_ON_DELIVERY";
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        email: input.email.toLowerCase(),
        phone: input.phone,
        fullName: input.fullName,
        addressLine1: input.deliveryMethod === "PICKUP" ? "Store pickup" : input.addressLine1,
        addressLine2: input.addressLine2 ?? null,
        city: input.city,
        state: input.state,
        deliveryZoneId: q.zone?.id ?? null,
        deliveryMethod: input.deliveryMethod,
        deliveryNote: input.deliveryNote ?? null,
        subtotal: q.subtotal,
        discount: q.discount,
        shippingFee: q.shippingFee,
        total: q.total,
        couponCode: q.couponCode,
        pointsRedeemed: q.pointsApplied,
        pointsDiscount: q.pointsDiscount,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === "BANK_TRANSFER" ? "AWAITING_CONFIRMATION" : "PENDING",
        status: isOffline ? "PENDING" : "PENDING",
        source: input.source ?? "WEB",
        items: {
          create: [
            ...q.lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            sku: l.sku,
            image: l.image,
            unitPrice: l.unitPrice,
            quantity: l.quantity,
          })),
            // Free promo gifts as ₦0 lines, so staff see them on the order and pack them.
            ...q.gifts.map((g) => ({ productId: null, name: `FREE GIFT: ${g.name} (${g.promo})`, sku: "PROMO-GIFT", image: g.image, unitPrice: 0, quantity: g.quantity })),
          ],
        },
        events: {
          create: {
            status: "PENDING",
            note:
              input.paymentMethod === "BANK_TRANSFER"
                ? "Order placed. Waiting for your bank transfer to be confirmed."
                : input.paymentMethod === "PAY_ON_DELIVERY"
                  ? "Order placed. You'll pay on delivery or pickup."
                  : "Order placed. Waiting for payment.",
          },
        },
      },
      include: { items: true },
    });
    if (input.userId && q.pointsApplied > 0) await redeemForOrder(tx, input.userId, q.pointsApplied, created.id, orderNumber);
    if (input.userId) await tx.cartItem.deleteMany({ where: { userId: input.userId } });
    return created;
  });

  if (order.paymentMethod === "BANK_TRANSFER" || order.paymentMethod === "PAY_ON_DELIVERY") {
    sendOrderEmail(order.id, "placed").catch((e) => console.error("[mail]", e));
  }
  // Tell the owner straight away, for every payment method (online payments get a second "PAID" alert).
  notifyOwnerOfOrder(order.id, "placed").catch((e) => console.error("[order-alert]", e));
  return order;
}

/** Marks an order paid after server-side verification. Safe to call more than once. */
export async function markOrderPaid(orderId: string, amountPaid: number, provider: string, providerRef?: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) throw new ApiError(404, "Order not found");
  if (order.paymentStatus === "PAID") return order;
  if (amountPaid < order.total) {
    await db.orderEvent.create({
      data: { orderId, status: order.status, note: `${provider}: amount mismatch (paid ${amountPaid}, expected ${order.total}).`, isPublic: false },
    });
    throw new ApiError(400, "Payment amount did not match the order total. Our team will contact you.");
  }
  const updated = await db.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "PAID",
      paidAt: new Date(),
      status: order.status === "PENDING" ? "CONFIRMED" : order.status,
      events: {
        create: [
          { status: "CONFIRMED", note: `Payment received via ${provider}. Thank you!` },
          ...(providerRef ? [{ status: "CONFIRMED", note: `Provider reference: ${providerRef}`, isPublic: false }] : []),
        ],
      },
    },
  });
  sendOrderEmail(orderId, "paid").catch((e) => console.error("[mail]", e));
  pushOrderUpdate(updated, "Payment received. Thank you!", "We're getting your order ready.").catch((e) => console.error("[push]", e));
  notifyOwnerOfOrder(orderId, "paid").catch((e) => console.error("[order-alert]", e));
  return updated;
}

export async function markPaymentFailed(orderId: string, provider: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.paymentStatus === "PAID") return;
  await db.order.update({
    where: { id: orderId },
    data: { paymentStatus: "FAILED", events: { create: { status: order.status, note: `${provider} payment was not completed.` } } },
  });
}

/** Status change by staff, with stock restored on cancellation. */
export async function updateOrderStatus(orderId: string, status: string, note?: string | null, notify = true) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw new ApiError(404, "Order not found");
  if (order.status === status && !note) return order;
  if (order.status === "CANCELLED" && status !== "CANCELLED") throw new ApiError(400, "Cancelled orders cannot be reopened. Create a new order instead.");

  const updated = await db.$transaction(async (tx) => {
    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      for (const it of order.items) {
        if (it.productId)
          await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity }, soldCount: { decrement: it.quantity } } });
      }
    }
    return tx.order.update({
      where: { id: orderId },
      data: { status, events: { create: { status, note: note || null } } },
    });
  });
  if (notify && order.status !== status) {
    sendOrderEmail(orderId, "status").catch((e) => console.error("[mail]", e));
    pushOrderUpdate(updated, ORDER_STATUS_LABEL[status] ?? status, note || STATUS_PUSH_TEXT[status] || "Tap to see the latest on your order.").catch((e) => console.error("[push]", e));
  }
  // King Points: credit on delivery, give back / take back on cancellation.
  if (status === "DELIVERED") await settleOrderRewards(orderId).catch((e) => console.error("[rewards]", e));
  if (status === "CANCELLED" && order.status !== "CANCELLED") await reverseOrderRewards(orderId, "was cancelled").catch((e) => console.error("[rewards]", e));
  return updated;
}

export async function getOrderForTracking(orderNumber: string, emailOrPhone: string) {
  const order = await db.order.findUnique({
    where: { orderNumber: orderNumber.trim().toUpperCase() },
    include: { items: true, events: { where: { isPublic: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!order) return null;
  const key = emailOrPhone.trim().toLowerCase();
  const digits = (s: string) => s.replace(/\D/g, "").slice(-10);
  const matches = order.email === key || (digits(key).length >= 10 && digits(order.phone) === digits(key));
  return matches ? order : null;
}

const STATUS_PUSH_TEXT: Record<string, string> = {
  CONFIRMED: "Your order is confirmed. We'll let you know when it's on the way.",
  PROCESSING: "We're preparing your order now.",
  SHIPPED: "Your order is on its way to you.",
  OUT_FOR_DELIVERY: "Our rider is on the way. Please keep your phone close.",
  READY_FOR_PICKUP: "Your order is ready for pickup at our Mission Road store.",
  DELIVERED: "Delivered! Enjoy your new tech, and thank you for shopping with us.",
  CANCELLED: "Your order was cancelled. Call or WhatsApp us if this is a surprise.",
};

/** Order news on the customer's phone (if they turned on notifications as a customer or followed this order). */
async function pushOrderUpdate(o: { orderNumber: string; userId: string | null; email: string }, headline: string, body: string) {
  await pushToPerson(
    { userId: o.userId, email: o.email },
    { title: `Order ${o.orderNumber}: ${headline}`, body, url: `/track-order?order=${o.orderNumber}`, tag: `order-${o.orderNumber}` },
  );
}
