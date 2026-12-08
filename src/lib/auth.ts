import { createHmac, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "./db";

export const SESSION_COOKIE = "kth_session";
const SESSION_DAYS = 30;

function secretKey() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short. Set a random value of at least 32 characters in .env");
  }
  return new TextEncoder().encode(s);
}

export type SessionPayload = { sub: string; role: string };

export async function createToken(user: { id: string; role: string }) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setIssuer("kth")
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: "kth" });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: String(payload.role ?? "CUSTOMER") };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

const publicUserSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

export type PublicUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  createdAt: Date;
};

async function userFromToken(token: string | undefined | null): Promise<PublicUser | null> {
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  const user = await db.user.findUnique({ where: { id: payload.sub }, select: publicUserSelect });
  if (!user || !user.isActive) return null;
  return user;
}

/** Current user for Server Components and Server Actions (reads the session cookie). */
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  return userFromToken(store.get(SESSION_COOKIE)?.value);
});

/** Current user for API routes: accepts a mobile-app Bearer token or the website cookie. */
export async function getRequestUser(req: Request): Promise<PublicUser | null> {
  const header = req.headers.get("authorization");
  if (header?.startsWith("Bearer ")) return userFromToken(header.slice(7));
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.split(/;\s*/).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return userFromToken(match ? decodeURIComponent(match.slice(SESSION_COOKIE.length + 1)) : null);
}

export const isStaff = (u: PublicUser | null) => !!u && (u.role === "ADMIN" || u.role === "STAFF");

/** Unforgeable token that lets a guest view their own order receipt right after checkout. */
export function receiptToken(orderNumber: string) {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`receipt:${orderNumber}`).digest("base64url").slice(0, 32);
}

export function validReceipt(orderNumber: string, token: string | undefined | null) {
  if (!token) return false;
  const a = Buffer.from(receiptToken(orderNumber));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
