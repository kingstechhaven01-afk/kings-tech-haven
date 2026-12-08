import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getRequestUser, isStaff, type PublicUser } from "./auth";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export const ok = <T>(data: T, init?: number | ResponseInit) =>
  NextResponse.json({ ok: true, data }, typeof init === "number" ? { status: init } : init);

export function fail(status: number, message: string, details?: unknown) {
  return NextResponse.json({ ok: false, error: { message, details } }, { status });
}

type Ctx<P> = { params: Promise<P> };
type Handler<P> = (req: Request, ctx: { params: P; user: PublicUser | null }) => Promise<Response>;

/**
 * Wraps every API route: consistent JSON errors, auth lookup, and a CSRF check for
 * cookie-authenticated writes (mobile apps use Bearer tokens and are not affected).
 */
export function route<P = Record<string, string>>(
  handler: Handler<P>,
  opts: { auth?: "user" | "staff" | "admin" } = {},
) {
  return async (req: Request, ctx: Ctx<P>) => {
    try {
      const user = await getRequestUser(req);
      if (opts.auth && !user) throw new ApiError(401, "Please sign in to continue.");
      if (opts.auth === "staff" && !isStaff(user)) throw new ApiError(403, "Staff access only.");
      if (opts.auth === "admin" && user?.role !== "ADMIN") throw new ApiError(403, "Admin access only.");

      const unsafe = !["GET", "HEAD", "OPTIONS"].includes(req.method);
      const usesCookie = !req.headers.get("authorization");
      if (unsafe && usesCookie) {
        const origin = req.headers.get("origin");
        const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
        if (origin && host && new URL(origin).host !== host) throw new ApiError(403, "Cross-site request blocked.");
      }

      const params = (ctx?.params ? await ctx.params : {}) as P;
      return await handler(req, { params, user });
    } catch (e) {
      if (e instanceof ApiError) return fail(e.status, e.message, e.details);
      if (e instanceof ZodError)
        return fail(422, e.issues[0]?.message ?? "Invalid input", e.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
      console.error("[api]", e);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body");
  }
  return schema.parse(json);
}

/** Very small in-memory rate limiter (per server instance). Swap for Redis/Upstash when scaling out. */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  b.count++;
  if (b.count > limit) throw new ApiError(429, "Too many attempts. Please wait a few minutes and try again.");
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
