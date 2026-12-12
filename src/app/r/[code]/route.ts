import { NextResponse } from "next/server";
import { REF_COOKIE } from "@/lib/constants";

/** Short invite link shared by customers: /r/PEACE7K2Q → remembers the code for 30 days, then shows the invite page. */
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const code = (await ctx.params).code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
  const res = NextResponse.redirect(new URL(`/invite/${code}`, req.url), 307);
  if (code.length >= 4) res.cookies.set(REF_COOKIE, code, { path: "/", maxAge: 30 * 24 * 3600, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return res;
}
