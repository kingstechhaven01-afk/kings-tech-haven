import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";

/** In-app alerts: price drops, points earned, referral rewards. */
export const GET = route(async (_req, { user }) => {
  const [items, unread] = await Promise.all([
    db.notification.findMany({ where: { userId: user!.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    db.notification.count({ where: { userId: user!.id, readAt: null } }),
  ]);
  return ok({ unread, items });
}, { auth: "user" });

/** Mark alerts as read: { ids: [...] } or {} for all. */
export const POST = route(async (req, { user }) => {
  const { ids } = await body(req, z.object({ ids: z.array(z.string()).max(100).optional() }));
  const res = await db.notification.updateMany({ where: { userId: user!.id, readAt: null, ...(ids ? { id: { in: ids } } : {}) }, data: { readAt: new Date() } });
  return ok({ marked: res.count });
}, { auth: "user" });
