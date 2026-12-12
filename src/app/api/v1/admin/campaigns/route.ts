import { z } from "zod";
import { body, ok, route } from "@/lib/api";
import { getCampaigns, saveCampaigns } from "@/lib/campaigns";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a full date");
const list = z.array(z.string().trim().max(80)).max(30).transform((a) => a.filter(Boolean));

const schema = z.object({
  seasons: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        name: z.string().trim().min(2).max(80),
        theme: z.enum(["christmas", "easter", "independence", "valentine", "ramadan"]),
        start: date,
        end: date,
        enabled: z.boolean(),
        greeting: z.string().trim().max(160),
      }),
    )
    .max(20)
    .optional(),
  promo: z
    .object({ enabled: z.boolean(), title: z.string().trim().min(2).max(60), start: date, end: date, gifts: list, giftImages: z.array(z.string().trim().max(1000)).max(30).optional(), categories: list, keywords: list, badge: z.string().trim().max(40) })
    .optional(),
  monthly: z.object({ enabled: z.boolean(), days: z.coerce.number().int().min(1).max(28), message: z.string().trim().max(400), sendEmail: z.boolean() }).optional(),
  birthday: z
    .object({
      enabled: z.boolean(),
      message: z.string().trim().max(500),
      couponEnabled: z.boolean(),
      couponType: z.enum(["FIXED", "PERCENT"]),
      couponValue: z.coerce.number().int().min(0).max(1_000_000),
      couponMinSubtotal: z.coerce.number().int().min(0),
      couponMaxDiscount: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(0).nullable()),
      couponDays: z.coerce.number().int().min(1).max(60),
      sendEmail: z.boolean(),
    })
    .refine((b) => b.couponType !== "PERCENT" || b.couponValue <= 50, { message: "A birthday percentage discount can be at most 50%." })
    .optional(),
});

/** Seasonal themes, gift promo, monthly welcome and birthday treat settings (Admin → Celebrations). */
export const GET = route(async () => ok(await getCampaigns()), { auth: "staff" });

export const PUT = route(async (req) => {
  await saveCampaigns(await body(req, schema));
  return ok(await getCampaigns());
}, { auth: "admin" });
