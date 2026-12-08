import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { couponSchema } from "@/lib/validation";

export const GET = route(async () => ok(await db.coupon.findMany({ orderBy: { createdAt: "desc" } })), { auth: "staff" });
export const POST = route(async (req) => {
  const input = await body(req, couponSchema);
  if (input.type === "PERCENT" && input.value > 90) throw new ApiError(400, "Percentage discounts must be 90% or less.");
  if (await db.coupon.findUnique({ where: { code: input.code } })) throw new ApiError(409, "That code already exists.");
  return ok(await db.coupon.create({ data: input }), 201);
}, { auth: "staff" });
