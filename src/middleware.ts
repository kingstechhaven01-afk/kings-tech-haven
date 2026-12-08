import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/** First line of defence for private areas. Each page and API route still checks permissions itself. */
export async function middleware(req: NextRequest) {
  const token = req.cookies.get("kth_session")?.value;
  const { pathname } = req.nextUrl;
  let role: string | null = null;
  if (token && process.env.AUTH_SECRET) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET), { issuer: "kth" });
      role = String(payload.role ?? "CUSTOMER");
    } catch {
      role = null;
    }
  }
  if (!role) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/admin") && role !== "ADMIN" && role !== "STAFF") return NextResponse.redirect(new URL("/account", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/account/:path*"] };
