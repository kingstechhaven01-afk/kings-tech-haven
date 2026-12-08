import { z } from "zod";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const { isHandled } = await body(req, z.object({ isHandled: z.boolean() }));
  return ok(await db.contactMessage.update({ where: { id: params.id }, data: { isHandled } }));
}, { auth: "staff" });
