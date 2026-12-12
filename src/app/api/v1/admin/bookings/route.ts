import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";

export const GET = route(async (req) => {
  const status = new URL(req.url).searchParams.get("status");
  return ok(await db.serviceBooking.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 300 }));
}, { auth: "staff" });
