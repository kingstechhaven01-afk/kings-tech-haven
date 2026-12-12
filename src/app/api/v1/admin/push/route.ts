import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route, ApiError } from "@/lib/api";
import { audienceWhere, broadcast, type Audience } from "@/lib/push";

/** Phones that can receive notifications, split by type, plus the last messages sent. */
export const GET = route(async () => {
  const [total, customers, staff, android, ios, installed, history] = await Promise.all([
    db.pushSubscription.count(),
    db.pushSubscription.count({ where: audienceWhere("CUSTOMERS") }),
    db.pushSubscription.count({ where: audienceWhere("STAFF") }),
    db.pushSubscription.count({ where: { platform: "ANDROID" } }),
    db.pushSubscription.count({ where: { platform: "IOS" } }),
    db.pushSubscription.count({ where: { installed: true } }),
    db.pushBroadcast.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  return ok({ counts: { total, customers, staff, android, ios, installed }, history });
}, { auth: "staff" });

const Send = z.object({
  title: z.string().trim().min(2, "Add a short title").max(80),
  body: z.string().trim().min(2, "Add a message").max(300),
  url: z.string().trim().max(300).optional().nullable()
    .refine((u) => !u || u.startsWith("/") || /^https:\/\//.test(u), "Link must start with / (a page on the store) or https://"),
  image: z.string().trim().max(500).optional().nullable()
    .refine((u) => !u || u.startsWith("/") || /^https:\/\//.test(u), "Picture link must start with / or https://"),
  audience: z.enum(["ALL", "CUSTOMERS", "STAFF"]).default("ALL"),
});

/** Send a notification now (deals, new arrivals, greetings). Admin only; "STAFF" = test on your own phones. */
export const POST = route(async (req, { user }) => {
  const b = await body(req, Send);
  if (b.audience !== "STAFF" && user!.role !== "ADMIN") throw new ApiError(403, "Only the admin can send to customers. Staff can send a test.");
  const r = await broadcast({ title: b.title, body: b.body, url: b.url || "/", image: b.image || null, tag: `bc-${Date.now()}` }, b.audience as Audience, `${user!.firstName} ${user!.lastName}`);
  return ok(r);
}, { auth: "staff" });
