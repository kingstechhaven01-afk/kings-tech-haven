import { ok, route } from "@/lib/api";
import { getVapidKeys } from "@/lib/push";

/** The public key a phone needs to subscribe to push notifications (web app and, later, the Play Store app). */
export const GET = route(async () => {
  const { publicKey } = await getVapidKeys();
  return ok({ publicKey });
});
