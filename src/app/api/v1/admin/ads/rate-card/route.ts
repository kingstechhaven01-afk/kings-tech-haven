import { revalidatePath } from "next/cache";
import { body, ok, route } from "@/lib/api";
import { rateCardSchema } from "@/lib/validation";
import { getRateCard, saveRateCard } from "@/lib/services/ads";

export const GET = route(async () => ok(await getRateCard()));

export const PUT = route(async (req) => {
  const card = await body(req, rateCardSchema);
  await saveRateCard(card);
  revalidatePath("/advertise");
  return ok(card);
}, { auth: "staff" });
