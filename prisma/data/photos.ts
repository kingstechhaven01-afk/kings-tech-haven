import { PHOTO_HOSTS } from "./market-prices";

/**
 * Returns the first photo link that really loads as an image (following redirects), or null.
 * Only hosts in PHOTO_HOSTS are accepted, because those are the ones the site is allowed to show.
 */
export async function firstWorkingPhoto(candidates: string[], timeoutMs = 10_000): Promise<string | null> {
  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; KingsTechHavenCatalog/1.0)", Accept: "image/*" },
      });
      const type = res.headers.get("content-type") ?? "";
      const finalUrl = res.url || url;
      const host = new URL(finalUrl).hostname;
      const size = Number(res.headers.get("content-length") ?? "0");
      await res.body?.cancel();
      if (res.ok && type.startsWith("image/") && PHOTO_HOSTS.includes(host) && (size === 0 || size > 3_000)) return finalUrl;
    } catch {
      // try the next link
    }
  }
  return null;
}

/** Checks many products at once (a few at a time, to be polite to the photo sites). */
export async function resolvePhotos(entries: { sku: string; photos: string[] }[], parallel = 6) {
  const out: Record<string, string | null> = {};
  for (let i = 0; i < entries.length; i += parallel) {
    const batch = entries.slice(i, i + parallel);
    const found = await Promise.all(batch.map((e) => (e.photos.length ? firstWorkingPhoto(e.photos) : Promise.resolve(null))));
    batch.forEach((e, n) => (out[e.sku] = found[n]));
  }
  return out;
}
