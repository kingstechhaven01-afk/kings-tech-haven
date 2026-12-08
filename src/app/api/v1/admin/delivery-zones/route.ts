import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { zoneSchema } from "@/lib/validation";

export const GET = route(async () => ok(await db.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } })), { auth: "staff" });
export const POST = route(async (req) => ok(await db.deliveryZone.create({ data: await body(req, zoneSchema) }), 201), { auth: "staff" });
