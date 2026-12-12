import { ok, route } from "@/lib/api";
import { getGreeting } from "@/lib/services/celebrations";

/**
 * What to celebrate right now, for the website and the mobile app: the active seasonal theme,
 * the gift promo (e.g. free laptop bag + mouse), the monthly welcome, and, for a signed-in customer
 * whose birthday is today, a personal birthday greeting with their treat code.
 */
export const GET = route(async (_req, { user }) => ok(await getGreeting(user)));
