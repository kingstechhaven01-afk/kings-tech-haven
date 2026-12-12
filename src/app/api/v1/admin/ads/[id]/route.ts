import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { adSchema } from "@/lib/validation";
import { adDate } from "@/lib/services/ads";

export const PUT = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, adSchema);
  const ad = await db.adPlacement.update({ where: { id: params.id }, data: { ...input, startsAt: adDate(input.startsAt), endsAt: adDate(input.endsAt, true) } });
  revalidatePath("/");
  return ok(ad);
}, { auth: "staff" });

/** Quick on/off switch and "reset stats" for a new campaign period. */
export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, z.object({ isActive: z.boolean().optional(), resetStats: z.boolean().optional() }));
  const ad = await db.adPlacement.update({ where: { id: params.id }, data: { ...(input.isActive !== undefined ? { isActive: input.isActive } : {}), ...(input.resetStats ? { impressions: 0, clicks: 0 } : {}) } });
  revalidatePath("/");
  return ok(ad);
}, { auth: "staff" });

export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await db.adPlacement.delete({ where: { id: params.id } });
  revalidatePath("/");
  return ok(null);
}, { auth: "staff" });
