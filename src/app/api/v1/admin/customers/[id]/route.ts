import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { customerUpdateSchema } from "@/lib/validation";

export const PATCH = route<{ id: string }>(async (req, { params, user }) => {
  const input = await body(req, customerUpdateSchema);
  if (params.id === user!.id) throw new ApiError(400, "You can't change your own role or disable your own account.");
  if (input.role && user!.role !== "ADMIN") throw new ApiError(403, "Only admins can change roles.");
  return ok(await db.user.update({ where: { id: params.id }, data: input, select: { id: true, role: true, isActive: true } }));
}, { auth: "staff" });
