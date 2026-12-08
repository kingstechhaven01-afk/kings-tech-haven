import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, body, clientIp, rateLimit, route } from "@/lib/api";
import { checkPassword, createToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  const input = await body(req, loginSchema);
  rateLimit(`login:${clientIp(req)}:${input.email}`, 8, 15 * 60_000);
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user || !(await checkPassword(input.password, user.passwordHash))) throw new ApiError(401, "Incorrect email or password.");
  if (!user.isActive) throw new ApiError(403, "This account has been disabled. Please contact us.");
  const token = await createToken(user);
  const res = NextResponse.json({ ok: true, data: { token, user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role } } });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
});
