import { cache } from "react";
import { db } from "./db";
import { DEFAULT_SETTINGS, type StoreSettings } from "./site";

export const getSettings = cache(async (): Promise<StoreSettings> => {
  const rows = await db.setting.findMany();
  const out = { ...DEFAULT_SETTINGS } as Record<string, string>;
  for (const r of rows) if (r.key in out) out[r.key] = r.value;
  return out as StoreSettings;
});

export async function saveSettings(values: Partial<StoreSettings>) {
  const keys = Object.keys(DEFAULT_SETTINGS) as (keyof StoreSettings)[];
  await db.$transaction(
    keys
      .filter((k) => typeof values[k] === "string")
      .map((k) =>
        db.setting.upsert({ where: { key: k }, create: { key: k, value: values[k]! }, update: { value: values[k]! } }),
      ),
  );
}
