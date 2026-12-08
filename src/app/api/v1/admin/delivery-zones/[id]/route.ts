import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { zoneSchema } from "@/lib/validation";

export const PUT = route<{ id: string }>(async (req, { params }) => ok(await db.deliveryZone.update({ where: { id: params.id }, data: await body(req, zoneSchema) })), { auth: "staff" });
export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await db.deliveryZone.delete({ where: { id: params.id } });
  return ok(null);
}, { auth: "staff" });
