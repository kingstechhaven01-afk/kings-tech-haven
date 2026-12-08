import { ok, route } from "@/lib/api";
import { getAnalytics } from "@/lib/services/admin";

export const GET = route(async (req) => {
  const days = Math.min(365, Math.max(7, Number(new URL(req.url).searchParams.get("days")) || 30));
  return ok(await getAnalytics(days));
}, { auth: "staff" });
