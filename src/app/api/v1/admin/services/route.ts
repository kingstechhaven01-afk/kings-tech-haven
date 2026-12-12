import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { serviceSchema } from "@/lib/validation";
import { listServices, uniqueServiceSlug } from "@/lib/services/bookings";

export const GET = route(async () => ok(await listServices({ includeInactive: true })), { auth: "staff" });

export const POST = route(async (req) => {
  const input = await body(req, serviceSchema);
  const s = await db.service.create({ data: { ...input, slug: await uniqueServiceSlug(input.name) } });
  revalidatePath("/services");
  return ok(s, 201);
}, { auth: "staff" });
