import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { bookingUpdateSchema } from "@/lib/validation";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, bookingUpdateSchema);
  const data: Record<string, unknown> = { ...input };
  if (input.depositStatus === "PAID") data.paidAt = new Date();
  return ok(await db.serviceBooking.update({ where: { id: params.id }, data }));
}, { auth: "staff" });
