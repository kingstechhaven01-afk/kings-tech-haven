import { ok, route } from "@/lib/api";
import { searchSuggestions } from "@/lib/services/catalog";

export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  return ok(await searchSuggestions(q));
});
