import { db } from "@/lib/db";
import { ApiError, ok, route } from "@/lib/api";
import { isStaff } from "@/lib/auth";

export const GET = route<{ number: string }>(
  async (_req, { params, user }) => {
    const order = await db.order.findUnique({
      where: { orderNumber: params.number },
      include: { items: true, events: { where: { isPublic: true }, orderBy: { createdAt: "asc" } } },
    });
    if (!order || (order.userId !== user!.id && !isStaff(user))) throw new ApiError(404, "Order not found");
    return ok(order);
  },
  { auth: "user" },
);
