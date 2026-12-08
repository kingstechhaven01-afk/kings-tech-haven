import { ok, route } from "@/lib/api";
import { getHomeData } from "@/lib/services/catalog";
import { getSettings } from "@/lib/settings";

/** Everything a mobile home screen needs in one call. */
export const GET = route(async () => {
  const [home, settings] = await Promise.all([getHomeData(), getSettings()]);
  return ok({ ...home, settings: { tagline: settings.tagline, announcement: settings.announcement, phone: settings.phone, whatsapp: settings.whatsapp } });
});
