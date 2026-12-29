/**
 * King's Tech Haven master catalogue import (replaces the old sync-catalog step on deploy).
 *
 * Reads data/kth-catalogue.csv (columns: id,category,product,price_ngn,stock_status,christmas_gift,details,photos),
 * creates/updates every product by SKU (KTH-0001 ...), and ARCHIVES (hides, never deletes) every product
 * that is not part of this catalogue. Orders that point to old products keep working.
 *
 *   npm run catalog:kth             normal run (skips if this version was already applied)
 *   npm run catalog:kth -- --force  apply again, overwriting prices/names edited in Admin
 *
 * If the CSV file is not present the script does nothing, so deploys never break.
 */
import { PrismaClient } from "@prisma/client";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const KTH_VERSION = "2026-12-29-kth-master-v3";
const TAGLINE = "Better Tech. Bigger Possibilities.";
const CSV_PATH = path.join(process.cwd(), "data", "kth-catalogue.csv");
const FORCE = process.argv.includes("--force");
const db = new PrismaClient();

type Row = { id: string; category: string; product: string; price_ngn: string; stock_status: string; christmas_gift: string; details: string; photos: string };

function parseCsv(text: string): Row[] {
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()]))) as Row[];
}

const slugify = (s: string) => s.toLowerCase().replace(/["'″]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

function categorySlug(cat: string, name: string): string {
  const n = name.toLowerCase();
  switch (cat) {
    case "Phones": return "smartphones";
    case "Windows laptops & 2-in-1s":
    case "Mac computers": return "laptops";
    case "Gaming laptops": return "gaming";
    case "Tablets": return "tablets";
    case "Wearables": return "wearables";
    case "Gaming Furniture": return "chairs";
    case "Lighting & Monitors": return /monitor/.test(n) && !/light|lamp|bar/.test(n) ? "monitors" : "desk-lighting";
    case "Gaming Peripherals":
      if (/headset|headphone/.test(n)) return "headsets";
      if (/mic/.test(n)) return "microphones";
      if (/webcam|camera/.test(n)) return "webcams";
      if (/mouse/.test(n)) return "mice";
      if (/keyboard/.test(n)) return "keyboards";
      return "accessories";
    default: return "accessories";
  }
}

const PLACEHOLDER: Record<string, string> = {
  laptops: "/products/laptop-silver.svg", gaming: "/products/laptop-gaming.svg", smartphones: "/products/phone-black.svg",
  tablets: "/products/tablet-silver.svg", wearables: "/products/watch-black.svg", headsets: "/products/headphones-black.svg",
  keyboards: "/products/keyboard-black.svg", mice: "/products/mouse-black.svg", monitors: "/products/monitor-flat.svg",
};
const BRANDS = ["Alienware", "Apple", "Acer", "Asus", "Dell", "HP", "Lenovo", "MSI", "Razer", "Microsoft", "Samsung", "Xiaomi", "Hikvision", "FIFINE", "MAONO", "Toshiba", "Surface", "MacBook", "iPhone", "iPad"];
function brandOf(name: string): string | null {
  const hit = BRANDS.find((b) => new RegExp(`\\b${b}\\b`, "i").test(name));
  if (!hit) return null;
  if (/macbook|iphone|ipad/i.test(hit)) return "Apple";
  if (/surface/i.test(hit)) return "Microsoft";
  return hit;
}

const LIST_PHOTO = /^(\/products\/|https:\/\/(psref\.lenovo\.com|i\.dell\.com)\/)/;
const LIST_SKU = /^KTH-\d{4}$/;

async function main() {
  if (!existsSync(CSV_PATH)) { console.log("KTH catalogue: data/kth-catalogue.csv not found, skipping."); return; }
  const done = await db.setting.findUnique({ where: { key: "catalogVersion" } });
  if (done?.value === KTH_VERSION && !FORCE) { console.log("KTH catalogue already applied:", KTH_VERSION); return; }
  const rows = parseCsv(readFileSync(CSV_PATH, "utf8")).filter((r) => r.id && r.product && (Number(r.price_ngn) > 0 || r.stock_status === "ask"));
  if (rows.length < 50) { console.log("KTH catalogue: CSV looks too small (" + rows.length + " rows), skipping."); return; }

  const cats = new Map((await db.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  // The live shop keeps broader departments than the catalogue: use them when the exact one does not exist.
  const BROADER: Record<string, string> = { gaming: "laptops", headsets: "audio", microphones: "audio", mice: "keyboards-mice", keyboards: "keyboards-mice" };
  const fallbackCat = cats.get("accessories") ?? cats.get("laptops");
  if (!fallbackCat) throw new Error("No categories found in the database");
  const brandIds = new Map((await db.brand.findMany({ select: { id: true, name: true } })).map((b) => [b.name.toLowerCase(), b.id]));
  const usedSlugs = new Set((await db.product.findMany({ select: { slug: true } })).map((p) => p.slug));

  // The first run replaces the old shop. After that, products added in Admin are left alone.
  const firstRun = !(await db.product.findMany({ select: { sku: true } })).some((p) => LIST_SKU.test(p.sku));

  let created = 0, updated = 0;
  for (const r of rows) {
    const slug0 = categorySlug(r.category, r.product);
    const categoryId = cats.get(slug0) ?? cats.get(BROADER[slug0] ?? "accessories") ?? fallbackCat;
    const bName = brandOf(r.product);
    let brandId: string | null = null;
    if (bName) {
      brandId = brandIds.get(bName.toLowerCase()) ?? null;
      if (!brandId) { const b = await db.brand.create({ data: { name: bName, slug: slugify(bName) } }); brandId = b.id; brandIds.set(bName.toLowerCase(), b.id); }
    }
    const isLaptopLike = ["laptops", "gaming", "smartphones", "tablets"].includes(slug0);
    const isNew = /brand ?new|sealed|new no box/i.test(r.details);
    const spec = (label: string) => r.details.match(new RegExp(`^${label}: (.+)$`, "m"))?.[1]?.trim();
    const cpu = r.product.match(/\b(Core (?:Ultra \d|i\d)|Ryzen (?:AI )?\d|Xeon|Celeron|Pentium|M[1-9])\b/)?.[1] ?? null;
    // "ask" = the last price is over a year old, so customers request today's price instead of ordering at the old one.
    const ask = r.stock_status === "ask";
    const condition = isNew || !isLaptopLike ? "NEW" : "UK_USED";
    const ram = r.product.match(/(\d+)\s?GB RAM/i);
    const sto = r.product.match(/(\d+)\s?(GB|TB) SSD/i);
    const gift = r.christmas_gift ? `\n\nChristmas offer: ${r.christmas_gift}.` : "";
    const note = r.photos.includes("https://") ? "\n\nPhotos are the maker's pictures of this model. Ask us for photos of the exact unit." : "";
    const description = `${r.details}${gift}${note}\n\nMessage us on WhatsApp to confirm availability, condition and delivery.`;
    const price = ask ? 0 : Math.round(Number(r.price_ngn));
    const existing = await db.product.findUnique({ where: { sku: r.id }, select: { id: true, price: true, images: { select: { url: true } } } });
    const data = {
      name: r.product.slice(0, 120), shortDescription: r.details.replace(/\s+/g, " ").slice(0, 160), description,
      price, categoryId, brandId, condition: condition as never,
      processor: cpu, gpu: spec("Graphics") ?? null, screenInches: Number(spec("Display")?.match(/^(\d+(?:\.\d+)?)"/)?.[1]) || null,
      // Shop policy (Warranty & returns page): 12 months on boxed brand-new devices, 6 months on everything else.
      warrantyMonths: /Condition: Brand new$/m.test(r.details) ? 12 : 6,
      isFeatured: r.stock_status === "featured", isNewArrival: r.stock_status === "new",
      ramGb: ram ? Number(ram[1]) : null, storageGb: sto ? Number(sto[1]) * (/tb/i.test(sto[2]) ? 1024 : 1) : null,
    };
    let productId: string;
    if (existing) {
      productId = existing.id;
      // Prices, stock, home-page picks and hidden products belong to Admin once a product exists. The list only fills in a missing price.
      const { price: listPrice, isFeatured: _f, isNewArrival: _n, ...facts } = data;
      const firstPrice = existing.price <= 0 && listPrice > 0;
      await db.product.update({ where: { id: existing.id }, data: { ...facts, ...(firstPrice ? { price: listPrice, stock: 1 } : {}) } });
      updated++;
    } else {
      let slug = slugify(r.product) || slugify(r.id); if (usedSlugs.has(slug)) slug = `${slug}-${r.id.toLowerCase()}`; usedSlugs.add(slug);
      const p = await db.product.create({ data: { ...data, sku: r.id, slug, stock: ask ? 0 : 1, status: "ACTIVE" } as never });
      productId = p.id; created++;
    }
    // Photos uploaded in Admin are never replaced: only our own drawings and the makers' pictures are.
    if (existing?.images.some((i) => !LIST_PHOTO.test(i.url))) continue;
    await db.productImage.deleteMany({ where: { productId } });
    const files = r.photos.split("|").map((s) => s.trim()).filter(Boolean);
    const urls = files.length ? files.map((f) => (f.startsWith("https://") ? f : `/products/kth/${f}`)) : PLACEHOLDER[slug0] ? [PLACEHOLDER[slug0]] : [];
    if (urls.length) await db.productImage.createMany({ data: urls.map((url, i) => ({ productId, url, alt: r.product.slice(0, 100), sortOrder: i })) as never });
  }

  // Hide everything that is not part of this catalogue. Nothing is deleted, so past orders stay intact.
  // Old products also have SKUs starting with "KTH-" (e.g. KTH-LP-HP840G8), so compare with the exact list of SKUs.
  const keep = new Set(rows.map((r) => r.id));
  const old = (await db.product.findMany({ where: { status: { not: "ARCHIVED" } }, select: { id: true, sku: true } })).filter((p) => !keep.has(p.sku) && (firstRun || LIST_SKU.test(p.sku))).map((p) => p.id);
  const hidden = await db.product.updateMany({ where: { id: { in: old } }, data: { status: "ARCHIVED" } });
  for (const [key, value] of [["catalogVersion", KTH_VERSION], ["tagline", TAGLINE]]) {
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log(`KTH catalogue ${KTH_VERSION}: ${created} created, ${updated} updated, ${hidden.count} old products archived.`);
}

main().catch((e) => console.error("KTH catalogue import skipped:", e)).finally(() => db.$disconnect());
