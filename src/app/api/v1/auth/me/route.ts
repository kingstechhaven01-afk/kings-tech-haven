import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { checkPassword, hashPassword } from "@/lib/auth";
import { profileSchema } from "@/lib/validation";

export const GET = route(async (_req, { user }) => ok(user), { auth: "user" });

export const PATCH = route(
  async (req, { user }) => {
    const input = await body(req, profileSchema);
    const data: Record<string, unknown> = { firstName: input.firstName, lastName: input.lastName, phone: input.phone || null };
    if (input.newPassword) {
      const full = await db.user.findUniqueOrThrow({ where: { id: user!.id } });
      if (!input.currentPassword || !(await checkPassword(input.currentPassword, full.passwordHash)))
        throw new ApiError(400, "Your current password is incorrect.");
      data.passwordHash = await hashPassword(input.newPassword);
    }
    const updated = await db.user.update({ where: { id: user!.id }, data, select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true } });
    return ok(updated);
  },
  { auth: "user" },
);
