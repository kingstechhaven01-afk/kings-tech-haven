import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { couponSchema } from "@/lib/validation";

export const PUT = route<{ id: string }>(async (req, { params }) => ok(await db.coupon.update({ where: { id: params.id }, data: await body(req, couponSchema) })), { auth: "staff" });
export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await db.coupon.delete({ where: { id: params.id } });
  return ok(null);
}, { auth: "staff" });
