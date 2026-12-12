import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { adjustPoints } from "@/lib/services/loyalty";

const adjustSchema = z.object({
  points: z.number().int().min(-1_000_000).max(1_000_000).refine((n) => n !== 0, "Enter a number of points"),
  note: z.string().trim().min(2, "Add a short reason").max(200),
});

/** Give or remove King Points by hand. Negative removes. */
export const POST = route<{ id: string }>(async (req, { params, user }) => {
  const { points, note } = await body(req, adjustSchema);
  const customer = await db.user.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!customer) throw new ApiError(404, "Customer not found");
  return ok(await adjustPoints(customer.id, points, note, user!.firstName));
}, { auth: "admin" });
