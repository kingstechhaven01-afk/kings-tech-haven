import { db } from "@/lib/db";
import { ok, route } from "@/lib/api";

export const GET = route(async () => ok(await db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 })), { auth: "staff" });
