import { z } from "zod";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { registerImpressions } from "@/lib/services/ads";

/** Called by the page when sponsored items actually come into view (once per visit per ad). */
export const POST = route(async (req) => {
  rateLimit(`adview:${clientIp(req)}`, 120, 60 * 60_000);
  const { ids } = await body(req, z.object({ ids: z.array(z.string().min(5).max(40)).min(1).max(10) }));
  return ok({ counted: await registerImpressions(ids) });
});
