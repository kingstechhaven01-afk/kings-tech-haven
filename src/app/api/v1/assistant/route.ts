import { z } from "zod";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { answer } from "@/lib/services/assistant";

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(30),
});

/** POST /api/v1/assistant — { messages: [{ role, content }] } → { reply, products, suggestions, mode } */
export const POST = route(async (req) => {
  const ip = clientIp(req);
  rateLimit(`assistant:min:${ip}`, 12, 60_000);
  rateLimit(`assistant:day:${ip}`, 150, 86_400_000);
  const { messages } = await body(req, schema);
  return ok(await answer(messages));
});
