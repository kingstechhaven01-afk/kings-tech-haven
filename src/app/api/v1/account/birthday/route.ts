import { z } from "zod";
import { body, ok, route } from "@/lib/api";
import { birthdaySchema } from "@/lib/validation";
import { getBirthdayForUser, saveBirthday } from "@/lib/services/celebrations";
import { ApiError } from "@/lib/api";
import { db } from "@/lib/db";

/** The signed-in customer's birthday (day + month, year optional). */
export const GET = route(async (_req, { user }) => {
  const b = await getBirthdayForUser(user!.id);
  return ok(b ? { day: b.day, month: b.month, year: b.year } : null);
}, { auth: "user" });

export const PUT = route(async (req, { user }) => {
  const input = await body(req, z.object({ birthday: birthdaySchema.nullable() }));
  if (!input.birthday) {
    await db.birthday.deleteMany({ where: { userId: user!.id } });
    return ok(null);
  }
  const saved = await saveBirthday({ ...input.birthday, email: user!.email, userId: user!.id, name: `${user!.firstName} ${user!.lastName}`, phone: user!.phone, source: "PROFILE" });
  if (!saved) throw new ApiError(422, "Please choose a real date.");
  return ok({ day: saved.day, month: saved.month, year: saved.year });
}, { auth: "user" });
