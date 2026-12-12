import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ApiError, body, clientIp, rateLimit, route } from "@/lib/api";
import { createToken, hashPassword, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { saveBirthday } from "@/lib/services/celebrations";
import { onCustomerRegistered } from "@/lib/services/loyalty";
import { REF_COOKIE } from "@/lib/constants";



export const POST = route(async (req) => {
  rateLimit(`register:${clientIp(req)}`, 10, 15 * 60_000);
  const input = await body(req, registerSchema);
  if (await db.user.findUnique({ where: { email: input.email } })) throw new ApiError(409, "An account with this email already exists. Try signing in.");
  const user = await db.user.create({
    data: { email: input.email, firstName: input.firstName, lastName: input.lastName, phone: input.phone || null, passwordHash: await hashPassword(input.password) },
  });
  if (input.birthday)
    await saveBirthday({ ...input.birthday, email: user.email, userId: user.id, name: `${user.firstName} ${user.lastName}`, phone: user.phone, source: "SIGNUP" }).catch((e) => console.error("[birthday]", e));
  // Referral code from the form/app, or from the invite link cookie (/r/CODE).
  const cookieRef = (req.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${REF_COOKIE}=`))?.slice(REF_COOKIE.length + 1);
  let rewards = { signupBonus: 0, friendReward: 0, referred: false };
  try {
    rewards = await onCustomerRegistered(user.id, input.referralCode || (cookieRef ? decodeURIComponent(cookieRef) : null));
  } catch (e) {
    console.error("[rewards:register]", e); // never block sign-up because of rewards
  }
  const token = await createToken(user);
  const res = NextResponse.json({ ok: true, data: { token, user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role }, rewards } }, { status: 201 });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  if (cookieRef) res.cookies.delete(REF_COOKIE);
  return res;
});
