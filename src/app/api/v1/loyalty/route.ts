import { ok, route } from "@/lib/api";
import { getLoyaltySettings, publicLoyalty } from "@/lib/services/loyalty";

/** King Points programme rules (earn rate, point value, referral rewards). Public. */
export const GET = route(async () => ok(publicLoyalty(await getLoyaltySettings())));
