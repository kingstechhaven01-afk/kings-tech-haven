import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { adSchema } from "@/lib/validation";
import { adDate } from "@/lib/services/ads";

export const GET = route(async () => ok(await db.adPlacement.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "desc" }] })), { auth: "staff" });

export const POST = route(async (req) => {
  const input = await body(req, adSchema);
  const ad = await db.adPlacement.create({ data: { ...input, startsAt: adDate(input.startsAt), endsAt: adDate(input.endsAt, true) } });
  revalidatePath("/");
  return ok(ad, 201);
}, { auth: "staff" });
