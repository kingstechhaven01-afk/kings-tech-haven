import { z } from "zod";
import { body, ok, route } from "@/lib/api";
import { getSettings, saveSettings } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/site";
import { paymentConfig } from "@/lib/payments";

const schema = z.object(Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map((k) => [k, z.string().max(500).optional()])));

export const GET = route(async () => {
  const cfg = paymentConfig();
  return ok({ settings: await getSettings(), integrations: { paystack: cfg.paystack, flutterwave: cfg.flutterwave, simulator: cfg.simulator, email: !!process.env.RESEND_API_KEY, cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME } });
}, { auth: "staff" });

export const PUT = route(async (req) => {
  await saveSettings(await body(req, schema));
  return ok(await getSettings());
}, { auth: "admin" });
