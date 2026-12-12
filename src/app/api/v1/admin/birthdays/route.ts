import { ok, route } from "@/lib/api";
import { upcomingBirthdays } from "@/lib/services/celebrations";

/** Customers with a birthday in the next N days (default 31), soonest first, with WhatsApp links. */
export const GET = route(async (req) => {
  const days = Math.min(366, Math.max(0, Number(new URL(req.url).searchParams.get("days") ?? 31) || 31));
  return ok(await upcomingBirthdays(days));
}, { auth: "staff" });
