/**
 * Catalogue update: applies new market-based prices, the hidden lowest prices and real product photos
 * to the products that already exist in the database (matched by SKU).
 *
 * It runs automatically on every deploy (see "deploy-build" in package.json) but only does work once
 * per CATALOG_VERSION in prisma/data/market-prices.ts, so prices you later change in Admin are kept
 * until you publish a new catalogue version. Stock, status and badges are never touched.
 *
 *   npm run catalog:sync            apply if this version has not been applied yet
 *   npm run catalog:sync -- --force apply again anyway
 */
import { PrismaClient } from "@prisma/client";
import { SAMPLE_PRODUCTS } from "../prisma/data/products";
import { CATALOG_VERSION, MARKET } from "../prisma/data/market-prices";
import { floorPrice } from "../prisma/data/pricing-rules";
import { resolvePhotos } from "../prisma/data/photos";

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/["'″]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const FORCE = process.argv.includes("--force");

async function main() {
  const done = await db.setting.findUnique({ where: { key: "catalogVersion" } });
  if (done?.value === CATALOG_VERSION && !FORCE) {
    console.log(`Catalogue ${CATALOG_VERSION} already applied - nothing to do.`);
    return;
  }
  console.log(`Applying catalogue update ${CATALOG_VERSION}: checking product photos…`);
  const photos = await resolvePhotos(Object.entries(MARKET).map(([sku, m]) => ({ sku, photos: m.photos })));

  let updated = 0;
  const withPhoto: string[] = [];
  const noPhoto: string[] = [];
  for (const p of SAMPLE_PRODUCTS) {
    const m = MARKET[p.sku];
    const prod = await db.product.findUnique({ where: { sku: p.sku } });
    if (!m || !prod) continue;

    const slug = slugify(p.name);
    const slugTaken = slug !== prod.slug && (await db.product.findFirst({ where: { slug, NOT: { id: prod.id } } }));
    await db.product.update({
      where: { id: prod.id },
      data: {
        name: p.name,
        slug: slugTaken ? prod.slug : slug,
        shortDescription: p.short,
        description: p.description,
        price: p.price,
        compareAtPrice: null,
        processor: p.processor ?? null,
        ramGb: p.ramGb ?? null,
        storageGb: p.storageGb ?? null,
        screenInches: p.screenInches ?? null,
        gpu: p.gpu ?? null,
        os: p.os ?? null,
        color: p.color ?? null,
        specs: JSON.stringify(p.specs ?? {}),
      },
    });
    const pricing = { marketPrice: m.market, floorPrice: floorPrice(m.market), isEstimate: !!m.est, source: m.source, checkedAt: new Date() };
    await db.productPricing.upsert({ where: { productId: prod.id }, create: { productId: prod.id, ...pricing }, update: pricing });

    const photo = photos[p.sku];
    if (photo) {
      await db.productImage.deleteMany({ where: { productId: prod.id } });
      await db.productImage.create({ data: { productId: prod.id, url: photo, alt: p.name, sortOrder: 0 } });
      withPhoto.push(p.name);
    } else noPhoto.push(p.name);
    updated++;
  }

  if (!withPhoto.length) {
    // Photo sites could not be reached from this server: prices are applied, try photos again next deploy.
    console.log(`Prices applied for ${updated} products, but no product photo could be loaded. Will retry on the next deploy.`);
    return;
  }
  await db.setting.upsert({ where: { key: "catalogVersion" }, create: { key: "catalogVersion", value: CATALOG_VERSION }, update: { value: CATALOG_VERSION } });
  console.log(`Updated ${updated} products. Real photos: ${withPhoto.length}. Still using drawings: ${noPhoto.length}.`);
  if (noPhoto.length) console.log(`No photo found for: ${noPhoto.join("; ")}`);
}

main()
  .catch((e) => {
    // A failed catalogue update must never stop the website from deploying.
    console.error("Catalogue update skipped:", e);
  })
  .finally(() => db.$disconnect());
