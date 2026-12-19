/**
 * Catalogue update: adds new catalogue products, applies market-based prices, the hidden lowest prices
 * and real product photos (matched by SKU).
 *
 * Runs on every deploy (see "deploy-build" in package.json):
 *  - Once per CATALOG_VERSION (prisma/data/market-prices.ts): prices, names, descriptions, specs and
 *    photos are applied to every catalogue product, and missing catalogue products are created.
 *    Prices you change later in Admin are kept until you publish a new catalogue version.
 *  - Every deploy: products still showing a drawing get another try at finding a real photo.
 * Stock, status and badges of existing products are never touched.
 *
 *   npm run catalog:sync            normal run
 *   npm run catalog:sync -- --force apply the catalogue again even if this version was applied
 */
import { PrismaClient } from "@prisma/client";
import { SAMPLE_PRODUCTS, type SeedProduct } from "../prisma/data/products";
import { CATALOG_VERSION, MARKET, MASTER_CATALOG_PRICES, SUPPLIER_SELLING_PRICES } from "../prisma/data/market-prices";
import { workingPhotos } from "../prisma/data/photos";

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/["'″]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const FORCE = process.argv.includes("--force");
const photoCandidates = (p: SeedProduct) => (MARKET[p.sku]?.photos ?? []).filter((candidate) => !candidate.toLowerCase().includes("jumia"));

async function freeSlug(name: string, id?: string) {
  const base = slugify(name);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const clash = await db.product.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
    if (!clash) return slug;
  }
}

async function main() {
  const done = await db.setting.findUnique({ where: { key: "catalogVersion" } });
  const fullRun = FORCE || done?.value !== CATALOG_VERSION;

  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  const brandId = async (name: string) =>
    (await db.brand.upsert({ where: { name }, create: { name, slug: slugify(name) }, update: {} })).id;

  const existing = await db.product.findMany({ where: { sku: { in: SAMPLE_PRODUCTS.map((p) => p.sku) } }, include: { images: true } });
  const bySku = new Map(existing.map((e) => [e.sku, e]));
  const todo = SAMPLE_PRODUCTS.filter((p) => {
    const row = bySku.get(p.sku);
    return fullRun || !row || !row.images.some((i) => i.url.startsWith("http")) || row.images.some((i) => /(^|\.)jumia\./i.test(new URL(i.url).hostname));
  });
  if (!todo.length) {
    console.log(`Catalogue ${CATALOG_VERSION} applied and every product has a photo - nothing to do.`);
    return;
  }
  console.log(`Catalogue ${CATALOG_VERSION}: ${fullRun ? "full update" : "photo retry"} for ${todo.length} products…`);
  const photos = new Map<string, string[]>();
  for (let i = 0; i < todo.length; i += 4) {
    const batch = todo.slice(i, i + 4);
    const found = await Promise.all(batch.map(async (p) => workingPhotos(photoCandidates(p), 5)));
    batch.forEach((p, n) => photos.set(p.sku, found[n]));
  }

  let created = 0, updated = 0;
  const noPhoto: string[] = [];
  for (const p of todo) {
    const m = MARKET[p.sku];
    let prod = bySku.get(p.sku);
    const categoryId = cats[p.category];
    if (!categoryId) continue;

    if (!prod && m) {
      const row = await db.product.create({
        data: {
          name: p.name, slug: await freeSlug(p.name), sku: p.sku, shortDescription: p.short, description: p.description,
          price: p.price, stock: p.stock, condition: p.condition ?? "NEW", categoryId, brandId: await brandId(p.brand),
          processor: p.processor ?? null, ramGb: p.ramGb ?? null, storageGb: p.storageGb ?? null, screenInches: p.screenInches ?? null,
          gpu: p.gpu ?? null, os: p.os ?? null, color: p.color ?? null, specs: JSON.stringify(p.specs ?? {}), warrantyMonths: p.warrantyMonths ?? 12,
          isFeatured: !!p.featured, isBestSeller: !!p.bestSeller, isNewArrival: !!p.newArrival,
        },
      });
      await db.productImage.createMany({ data: p.images.map((img, n) => ({ productId: row.id, url: `/products/${img}.svg`, alt: p.name, sortOrder: n })) });
      prod = { ...row, images: [] };
      created++;
    } else if (prod && m && fullRun) {
      await db.product.update({
        where: { id: prod.id },
        data: {
          name: p.name, slug: prod.name === p.name ? prod.slug : await freeSlug(p.name, prod.id), shortDescription: p.short, description: p.description,
          price: MASTER_CATALOG_PRICES[p.sku]?.sellingPrice ?? p.price, compareAtPrice: null, processor: p.processor ?? null, ramGb: p.ramGb ?? null, storageGb: p.storageGb ?? null,
          screenInches: p.screenInches ?? null, gpu: p.gpu ?? null, os: p.os ?? null, color: p.color ?? null, specs: JSON.stringify(p.specs ?? {}),
        },
      });
      updated++;
    }
    if (!prod) continue;

    if (fullRun) {
      const quote = SUPPLIER_SELLING_PRICES[p.sku];
      if (quote) {
        const pricing = { marketPrice: quote.supplierPrice, floorPrice: quote.floorPrice, isEstimate: false, source: quote.source, checkedAt: new Date(quote.quotedAt) };
        await db.productPricing.upsert({ where: { productId: prod.id }, create: { productId: prod.id, ...pricing }, update: pricing });
      }
    }
    const productPhotos = photos.get(p.sku) ?? [];
    if (productPhotos.length) {
      await db.productImage.deleteMany({ where: { productId: prod.id } });
      await db.productImage.createMany({ data: productPhotos.map((url, n) => ({ productId: prod.id, url, alt: p.name, sortOrder: n })) });
    } else {\n      await db.productImage.deleteMany({ where: { productId: prod.id, url: { contains: "jumia." } } });\n      noPhoto.push(p.name);\n    }
  }

  const found = todo.length - noPhoto.length;
  if (fullRun && found > 0)
    await db.setting.upsert({ where: { key: "catalogVersion" }, create: { key: "catalogVersion", value: CATALOG_VERSION }, update: { value: CATALOG_VERSION } });
  console.log(`Created ${created}, updated ${updated}. Real photos found: ${found}. Still drawings: ${noPhoto.length}.`);
  if (noPhoto.length) console.log(`No photo yet for: ${noPhoto.join("; ")}`);
  if (fullRun && !found) console.log("No photo site could be reached from this server; prices were applied and photos will be tried again next deploy.");

  // Wishlist price-drop alerts for any price this update lowered (each drop is announced once).
  try {
    const { checkPriceDrops } = await import("../src/lib/services/alerts");
    const r = await checkPriceDrops();
    if (r.alerted) console.log(`Price-drop alerts sent for ${r.alerted} wishlist item(s).`);
  } catch (e) {
    console.error("Price-drop check skipped:", (e as Error).message);
  }
}

main()
  .catch((e) => console.error("Catalogue update skipped:", e)) // never block the website from deploying
  .finally(() => db.$disconnect());
