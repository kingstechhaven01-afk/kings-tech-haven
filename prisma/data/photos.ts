import { PHOTO_HOSTS } from "./market-prices";

/**
 * Finds a real product photo. Each candidate is one of:
 *   "https://…jpg"           a direct photo link (official maker photos first)
 *   "page:https://…"         a product page: its main photo (og:image) is used
 *   "jumia:<product name>"   Jumia's public product listing for that name: the first matching
 *                            product's photo is used (skips cases, covers, clones and the like)
 * Only photos from PHOTO_HOSTS are accepted, because those are the ones the website may show.
 * This runs on the server during a deploy, a handful of requests per product, once per catalogue version.
 */
const UA = "Mozilla/5.0 (compatible; KingsTechHavenCatalog/1.0; +https://kings-tech-haven.onrender.com)";
const JUNK = /\b(case|cover|protector|tempered|glass|clone|replica|skin|sticker|pouch|strap|band|sleeve|stand|holder|cable|adapter|battery|keyboard cover|refill|screen guard)\b/i;
const STOP = new Set(["the", "and", "with", "for", "uk", "used", "new", "wi", "fi", "wifi", "only", "edition", "inch", "gen", "of"]);

async function get(url: string, timeoutMs: number) {
  return fetch(url, { redirect: "follow", signal: AbortSignal.timeout(timeoutMs), headers: { "User-Agent": UA, "Accept-Language": "en" } });
}

async function isImage(url: string, timeoutMs: number): Promise<string | null> {
  try {
    const res = await get(url, timeoutMs);
    const type = res.headers.get("content-type") ?? "";
    const finalUrl = res.url || url;
    const size = Number(res.headers.get("content-length") ?? "0");
    await res.body?.cancel();
    if (res.ok && type.startsWith("image/") && PHOTO_HOSTS.includes(new URL(finalUrl).hostname) && (size === 0 || size > 3_000)) return finalUrl;
  } catch {
    /* next */
  }
  return null;
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}="([^"]+)"`, "i"))?.[1];
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

async function fromPage(url: string, timeoutMs: number): Promise<string | null> {
  try {
    const html = await (await get(url, timeoutMs)).text();
    const tag = html.match(/<meta[^>]+property="og:image"[^>]*>/i)?.[0] ?? html.match(/<meta[^>]+name="twitter:image"[^>]*>/i)?.[0];
    const img = tag && attr(tag, "content");
    return img ? isImage(decode(img), timeoutMs) : null;
  } catch {
    return null;
  }
}

function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/["'″()]/g, " ")
    .split(/[^a-z0-9.+]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

async function fromJumia(name: string, timeoutMs: number): Promise<string | null> {
  // Marketplace search results are not reliable enough to assign product photos automatically.\n  return null;\n  const want = tokens(name).slice(0, 7);
  const slug = want.join("-");
  try {
    const html = await (await get(`https://www.jumia.com.ng/slp/${encodeURIComponent(slug)}/`, timeoutMs)).text();
    const imgs = html.match(/<img[^>]+data-src="https:\/\/ng\.jumia\.is\/[^"]+"[^>]*>/gi) ?? [];
    for (const tag of imgs) {
      const src = attr(tag, "data-src");
      const alt = decode(attr(tag, "alt") ?? "");
      if (!src || !alt || JUNK.test(alt) && !JUNK.test(name)) continue;
      const have = new Set(tokens(alt));
      const hits = want.filter((t) => have.has(t)).length;
      if (hits / want.length < 0.75) continue;
      const big = decode(src).replace(/fit-in\/\d+x\d+/, "fit-in/680x680");
      const ok = await isImage(big, timeoutMs);
      if (ok) return ok;
    }
  } catch {
    /* nothing */
  }
  return null;
}

export async function firstWorkingPhoto(candidates: string[], timeoutMs = 8_000): Promise<string | null> {
  for (const c of candidates) {
    const found = c.startsWith("page:")
      ? await fromPage(c.slice(5), timeoutMs)
      : c.startsWith("jumia:")
        ? await fromJumia(c.slice(6), timeoutMs)
        : await isImage(c, timeoutMs);
    if (found) return found;
  }
  return null;
}

/** Extract the main image and gallery images from an exact product page. */
async function fromPageMany(url: string, limit: number, timeoutMs: number): Promise<string[]> {
  try {
    const html = await (await get(url, timeoutMs)).text();
    const candidates = new Set<string>();
    const og = html.match(/<meta[^>]+property="og:image"[^>]*>/i)?.[0] ?? html.match(/<meta[^>]+name="twitter:image"[^>]*>/i)?.[0];
    const main = og && attr(og, "content");
    if (main) candidates.add(decode(main));
    for (const match of html.matchAll(/https?:\/\/ng\.jumia\.is\/[^"'\s<>]+/gi)) {
      candidates.add(decode(match[0].replace(/\\\//g, "/").replace(/\\u0026/g, "&")));
      if (candidates.size >= limit * 4) break;
    }
    const found: string[] = [];
    for (const candidate of candidates) {
      const image = await isImage(candidate.replace(/&amp;/g, "&"), timeoutMs);
      if (image && !found.includes(image)) found.push(image);
      if (found.length >= limit) break;
    }
    return found;
  } catch {
    return [];
  }
}
/** Resolve several distinct real-photo candidates for a product, up to five. */
export async function workingPhotos(candidates: string[], limit = 5, timeoutMs = 8_000): Promise<string[]> {
  const found: string[] = [];
  for (const candidate of candidates) {
    const urls = candidate.startsWith("page:")
      ? await fromPageMany(candidate.slice(5), limit - found.length, timeoutMs)
      : [candidate.startsWith("jumia:")
        ? await fromJumia(candidate.slice(6), timeoutMs)
        : await isImage(candidate, timeoutMs)];
    for (const url of urls) if (url && !found.includes(url)) found.push(url);
    if (found.length >= limit) break;
  }
  return found;
}

/** Checks many products, a few at a time, to be polite to the photo sites. */
export async function resolvePhotos(entries: { sku: string; photos: string[] }[], parallel = 4) {
  const out: Record<string, string | null> = {};
  for (let i = 0; i < entries.length; i += parallel) {
    const batch = entries.slice(i, i + parallel);
    const found = await Promise.all(batch.map((e) => (e.photos.length ? firstWorkingPhoto(e.photos) : Promise.resolve(null))));
    batch.forEach((e, n) => (out[e.sku] = found[n]));
  }
  return out;
}
