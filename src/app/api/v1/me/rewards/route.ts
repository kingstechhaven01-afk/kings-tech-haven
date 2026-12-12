import { ok, route } from "@/lib/api";
import { getRewardsSummary } from "@/lib/services/loyalty";
import { SITE } from "@/lib/site";

/** The signed-in customer's King Points balance, history, referral code/link and invited friends. */
export const GET = route(async (_req, { user }) => ok(await getRewardsSummary(user!.id, SITE.url)), { auth: "user" });
