// Seasonal looks, gift promotions, monthly welcomes and birthday treats.
// Everything is stored as JSON in the Setting table (keys below) and edited in Admin → Celebrations,
// so the website and a future mobile app share the same rules through /api/v1/campaigns.
// All dates are Nigerian time (Africa/Lagos), "YYYY-MM-DD", start and end days included.
import { cache } from "react";
import { db } from "./db";
import type { Campaigns } from "./campaigns-shared";
export * from "./campaigns-shared";

export const DEFAULT_CAMPAIGNS: Campaigns = {
  seasons: [
    { id: "christmas-2026", name: "Christmas & New Year", theme: "christmas", start: "2026-12-01", end: "2027-01-05", enabled: true, greeting: "Merry Christmas from the King's Tech Haven family" },
  ],
  promo: {
    enabled: true,
    title: "December Special",
    start: "2026-12-01",
    end: "2027-01-05",
    gifts: ["Laptop bag", "Wireless mouse"],
    giftImages: ["/promo/laptop-bag.svg", "/promo/wireless-mouse.svg"],
    categories: ["laptops"],
    keywords: ["ROG Strix G", "Victus", "TUF Gaming", "LOQ", "Omen 16", "Alienware 16", "Legion", "Nitro", "Gaming Laptop"],
    badge: "Free bag + mouse",
  },
  monthly: { enabled: true, days: 7, message: "Thank you for being part of the King's Tech Haven family. Here's to a month of big possibilities.", sendEmail: true },
  birthday: {
    enabled: true,
    message: "From all of us at King's Tech Haven: thank you for being family. May your new year be full of joy, good health and big possibilities.",
    couponEnabled: true,
    couponType: "FIXED",
    couponValue: 5000,
    couponMinSubtotal: 50000,
    couponMaxDiscount: null,
    couponDays: 7,
    sendEmail: true,
  },
};

const KEYS = { seasons: "campaign.seasons", promo: "campaign.promo", monthly: "campaign.monthly", birthday: "campaign.birthday" } as const;

export const getCampaigns = cache(async (): Promise<Campaigns> => {
  const rows = await db.setting.findMany({ where: { key: { in: Object.values(KEYS) } } });
  const read = <K extends keyof Campaigns>(k: K): Campaigns[K] => {
    const row = rows.find((r) => r.key === KEYS[k]);
    if (!row) return DEFAULT_CAMPAIGNS[k];
    try {
      const v = JSON.parse(row.value);
      return (Array.isArray(DEFAULT_CAMPAIGNS[k]) ? v : { ...(DEFAULT_CAMPAIGNS[k] as object), ...v }) as Campaigns[K];
    } catch {
      return DEFAULT_CAMPAIGNS[k];
    }
  };
  return { seasons: read("seasons"), promo: read("promo"), monthly: read("monthly"), birthday: read("birthday") };
});

export async function saveCampaigns(values: Partial<Campaigns>) {
  await db.$transaction(
    (Object.keys(KEYS) as (keyof Campaigns)[])
      .filter((k) => values[k] !== undefined)
      .map((k) => {
        const value = JSON.stringify(values[k]);
        return db.setting.upsert({ where: { key: KEYS[k] }, create: { key: KEYS[k], value }, update: { value } });
      }),
  );
}

