import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { orderUpdateSchema } from "@/lib/validation";
import { markOrderPaid, updateOrderStatus } from "@/lib/services/orders";
import { reverseOrderRewards } from "@/lib/services/loyalty";

export const GET = route<{ id: string }>(async (_req, { params }) => {
  const order = await db.order.findUnique({ where: { id: params.id }, include: { items: true, events: { orderBy: { createdAt: "asc" } }, user: { select: { id: true, email: true } } } });
  if (!order) throw new ApiError(404, "Order not found");
  return ok(order);
}, { auth: "staff" });

export const PATCH = route<{ id: string }>(async (req, { params, user }) => {
  const input = await body(req, orderUpdateSchema);
  const order = await db.order.findUnique({ where: { id: params.id } });
  if (!order) throw new ApiError(404, "Order not found");
  if (input.paymentStatus && input.paymentStatus !== order.paymentStatus) {
    if (input.paymentStatus === "PAID") await markOrderPaid(order.id, order.total, `${order.paymentMethod} (confirmed by ${user!.firstName})`);
    else
      await db.order.update({
        where: { id: order.id },
        data: { paymentStatus: input.paymentStatus, events: { create: { status: order.status, note: `Payment marked ${input.paymentStatus} by ${user!.firstName}`, isPublic: false } } },
      });
    if (input.paymentStatus === "REFUNDED") await reverseOrderRewards(order.id, "was refunded");
  }
  if (input.status || input.note) await updateOrderStatus(order.id, input.status ?? order.status, input.note, input.notify);
  return ok(await db.order.findUnique({ where: { id: order.id }, include: { items: true, events: { orderBy: { createdAt: "asc" } } } }));
}, { auth: "staff" });
