import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const { isVisible } = await body(req, z.object({ isVisible: z.boolean() }));
  return ok(await db.review.update({ where: { id: params.id }, data: { isVisible } }));
}, { auth: "staff" });
