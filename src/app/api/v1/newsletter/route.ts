import { z } from "zod";
import { db } from "@/lib/db";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";

export const POST = route(async (req) => {
  rateLimit(`news:${clientIp(req)}`, 5, 30 * 60_000);
  const { email } = await body(req, z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address") }));
  await db.newsletterSubscriber.upsert({ where: { email }, create: { email }, update: {} });
  return ok({ subscribed: true });
});
