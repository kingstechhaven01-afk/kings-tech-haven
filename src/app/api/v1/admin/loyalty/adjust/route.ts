import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { adjustPoints } from "@/lib/services/loyalty";

/** Same as /admin/customers/{id}/points, but finds the customer by email (handy in Admin → Rewards). */
export const POST = route(async (req, { user }) => {
  const { email, points, note } = await body(req, z.object({
    email: z.string().trim().toLowerCase().email("Enter the customer's email"),
    points: z.number().int().min(-1_000_000).max(1_000_000).refine((n) => n !== 0, "Enter a number of points"),
    note: z.string().trim().min(2, "Add a short reason").max(200),
  }));
  const customer = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!customer) throw new ApiError(404, "No customer account with that email.");
  return ok(await adjustPoints(customer.id, points, note, user!.firstName));
}, { auth: "admin" });
