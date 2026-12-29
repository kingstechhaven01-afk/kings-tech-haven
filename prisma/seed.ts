import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SAMPLE_PRODUCTS } from "./data/products";
import { SUPPLIER_SELLING_PRICES } from "./data/market-prices";

const db = new PrismaClient();
const slugify = (s: string) => s.toLowerCase().replace(/["'″]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const CATEGORIES = [
  { slug: "laptops", name: "Laptops", description: "New and UK-used laptops for work, school and creativity.", image: "/products/laptop-silver.svg", sortOrder: 1 },
  { slug: "smartphones", name: "Smartphones", description: "iPhone, Samsung, Google, Tecno, Infinix and more.", image: "/products/phone-titanium.svg", sortOrder: 2 },
  { slug: "tablets", name: "Tablets", description: "iPad and Android tablets for learning, notes and entertainment.", image: "/products/tablet-silver.svg", sortOrder: 3 },
  { slug: "gaming", name: "Gaming PCs & Components", description: "Gaming laptops, custom PCs, components, consoles and controllers.", image: "/products/desktop-gaming.svg", sortOrder: 4 },
  { slug: "monitors", name: "Monitors & Displays", description: "Office monitors, gaming monitors and display accessories.", image: null, sortOrder: 5 },
  { slug: "office", name: "Office & Desk Setup", description: "Office chairs, desks, lighting and workstation essentials.", image: null, sortOrder: 6 },
  { slug: "accessories", name: "Computer Accessories", description: "Audio, wearables, keyboards, mice, mouse mats, power, storage and networking.", image: "/products/headphones-black.svg", sortOrder: 7 },
];
const SUBCATEGORIES = [
  { slug: "audio", name: "Audio", image: "/products/headphones-black.svg" },
  { slug: "wearables", name: "Smart Watches", image: "/products/watch-black.svg" },
  { slug: "keyboards-mice", name: "Keyboards & Mice", image: "/products/keyboard-black.svg" },
  { slug: "power", name: "Power & Charging", image: "/products/powerbank-black.svg" },
  { slug: "storage-networking", name: "Storage & Networking", image: "/products/ssd-black.svg" },
  { slug: "mice", name: "Mice", image: null },
  { slug: "mouse-mats", name: "Mouse Mats", image: null },
  { slug: "keyboards", name: "Keyboards", image: null },
  { slug: "webcams", name: "Webcams & Cameras", image: null },
  { slug: "microphones", name: "Microphones", image: null },
  { slug: "headsets", name: "Headsets", image: null },
  { slug: "monitor-accessories", name: "Monitor Accessories", image: null },
  { slug: "chairs", name: "Office & Gaming Chairs", image: null },
  { slug: "desk-lighting", name: "Desk & Lighting", image: null },
];

const ZONES = [
  { name: "Benin City", states: "Edo", cityMatch: "benin,ugbowo,uselu,ikpoba,ekenwan,sapele road,ugbor,gra,airport road,oregbeni", fee: 2_500, etaText: "Same day or next day", freeAbove: 1_000_000, sortOrder: 1 },
  { name: "Rest of Edo State", states: "Edo", fee: 5_000, etaText: "1–2 working days", sortOrder: 2 },
  { name: "South-South & neighbours", states: "Delta,Rivers,Bayelsa,Akwa Ibom,Cross River,Ondo,Kogi,Anambra", fee: 8_000, etaText: "2–3 working days", sortOrder: 3 },
  { name: "Lagos & Abuja", states: "Lagos,FCT - Abuja", fee: 9_500, etaText: "2–4 working days", sortOrder: 4 },
  { name: "Rest of Nigeria", states: "*", fee: 12_000, etaText: "3–6 working days", sortOrder: 5 },
];

const REVIEW_SNIPPETS = [
  ["Exactly as described", "Genuine product, well packaged and delivered quickly. Very happy."],
  ["Great service", "The team explained everything and set it up for me. Highly recommend King's Tech Haven."],
  ["Worth every naira", "Performance is excellent and the warranty gives me peace of mind."],
  ["Fast delivery", "Ordered in the morning and got it the next day. Smooth experience."],
];

// `--live` = first launch on the real website: runs only on an empty database, needs your own
// SEED_ADMIN_PASSWORD, and skips the demo customer, sample reviews/ratings and sample orders.
const LIVE = process.argv.includes("--live");

async function main() {
  if (LIVE) {
    if ((await db.user.count()) > 0) {
      console.log("Live database already set up - skipping first-launch setup.");
      return;
    }
    if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD || process.env.SEED_ADMIN_PASSWORD.length < 10) {
      throw new Error("First launch needs SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (10+ characters) in the hosting environment variables.");
    }
  }
  console.log(LIVE ? "Setting up King's Tech Haven live database…" : "Seeding King's Tech Haven sample data…");

  await db.setting.upsert({ where: { key: "tagline" }, create: { key: "tagline", value: "Better Tech. Bigger Possibilities." }, update: {} });

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@kingstechhaven.com").toLowerCase();
  const adminPw = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!2026";
  await db.user.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash: await bcrypt.hash(adminPw, 12), firstName: "Store", lastName: "Admin", role: "ADMIN", phone: "08073066957" },
    update: {},
  });
  const demo = LIVE ? null : await db.user.upsert({
    where: { email: "customer@example.com" },
    create: { email: "customer@example.com", passwordHash: await bcrypt.hash("Customer!2026", 12), firstName: "Ada", lastName: "Okoro", phone: "08030000000" },
    update: {},
  });
  if (demo) await db.address.deleteMany({ where: { userId: demo.id } });
  if (demo) await db.address.create({ data: { userId: demo.id, label: "Home", fullName: "Ada Okoro", phone: "08030000000", line1: "12 Ugbowo-Lagos Road", city: "Benin City", state: "Edo", isDefault: true } });

  const catIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const row = await db.category.upsert({ where: { slug: c.slug }, create: c, update: c });
    catIds[c.slug] = row.id;
  }
  let i = 0;
  for (const c of SUBCATEGORIES) {
    const parentId = c.slug === "chairs" || c.slug === "desk-lighting" ? catIds.office : c.slug === "monitor-accessories" ? catIds.monitors : catIds.accessories;
    const data = { slug: c.slug, name: c.name, image: c.image, parentId, sortOrder: ++i };
    const row = await db.category.upsert({ where: { slug: c.slug }, create: data, update: data });
    catIds[c.slug] = row.id;
  }

  const brandIds: Record<string, string> = {};
  for (const name of [...new Set(SAMPLE_PRODUCTS.map((p) => p.brand))]) {
    const row = await db.brand.upsert({ where: { name }, create: { name, slug: slugify(name) }, update: {} });
    brandIds[name] = row.id;
  }

  const now = Date.now();
  for (const [idx, p] of SAMPLE_PRODUCTS.entries()) {
    const slug = slugify(p.name);
    const data = {
      name: p.name,
      slug,
      sku: p.sku,
      shortDescription: p.short,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice ?? null,
      stock: p.stock,
      condition: p.condition ?? "NEW",
      categoryId: catIds[p.category],
      brandId: brandIds[p.brand],
      processor: p.processor ?? null,
      ramGb: p.ramGb ?? null,
      storageGb: p.storageGb ?? null,
      screenInches: p.screenInches ?? null,
      gpu: p.gpu ?? null,
      os: p.os ?? null,
      color: p.color ?? null,
      specs: JSON.stringify(p.specs ?? {}),
      warrantyMonths: p.warrantyMonths ?? 12,
      isFeatured: !!p.featured,
      isBestSeller: !!p.bestSeller,
      isNewArrival: !!p.newArrival,
      ratingAvg: LIVE ? 0 : p.rating?.[0] ?? 0,
      ratingCount: LIVE ? 0 : p.rating?.[1] ?? 0,
      soldCount: !LIVE && p.rating ? Math.round(p.rating[1] * 1.6) : 0,
      createdAt: new Date(now - idx * 36e5 * 7),
    };
    const { price: _seedPrice, stock: _seedStock, ...preservedAdminFields } = data;
    const prod = await db.product.upsert({ where: { sku: p.sku }, create: data, update: preservedAdminFields });
    const quote = SUPPLIER_SELLING_PRICES[p.sku];
    if (quote) {
      const pricing = { marketPrice: quote.supplierPrice, floorPrice: quote.floorPrice, isEstimate: false, source: quote.source, checkedAt: new Date(quote.quotedAt) };
      await db.productPricing.upsert({ where: { productId: prod.id }, create: { productId: prod.id, ...pricing }, update: pricing });
    }
    // Keep admin-managed and previously resolved real galleries across deploys.
    if ((await db.productImage.count({ where: { productId: prod.id } })) === 0) {
      await db.productImage.createMany({
        data: p.images.map((img, n) => ({ productId: prod.id, url: img.startsWith("http") || img.startsWith("/") ? img : `/products/${img}.svg`, alt: p.name, sortOrder: n })),
      });
    }
    const existing = await db.review.count({ where: { productId: prod.id } });
    if (!LIVE && !existing && p.rating) {
      const names = ["Osaro E.", "Chioma N.", "Tunde A.", "Efe O.", "Blessing I.", "Ibrahim M."];
      for (let r = 0; r < 3; r++) {
        const [title, body] = REVIEW_SNIPPETS[(idx + r) % REVIEW_SNIPPETS.length];
        await db.review.create({ data: { productId: prod.id, name: names[(idx + r) % names.length], rating: r === 2 && p.rating[0] < 4.8 ? 4 : 5, title, body, createdAt: new Date(now - (r + 1) * 864e5 * (idx % 9 + 2)) } });
      }
    }
  }

  if ((await db.deliveryZone.count()) === 0) await db.deliveryZone.createMany({ data: ZONES });

  for (const c of [
    { code: "WELCOME5", description: "5% off your first order (max ₦25,000)", type: "PERCENT", value: 5, maxDiscount: 25_000 },
    { code: "KTH10K", description: "₦10,000 off orders above ₦300,000", type: "FIXED", value: 10_000, minSubtotal: 300_000 },
  ])
    await db.coupon.upsert({ where: { code: c.code }, create: c, update: {} });

  // A few sample orders so the admin analytics have something to show (only on an empty database).
  if (demo && (await db.order.count()) === 0) {
    const products = await db.product.findMany({ include: { images: { take: 1 } } });
    const statuses = ["DELIVERED", "DELIVERED", "SHIPPED", "PROCESSING", "CONFIRMED", "PENDING", "DELIVERED", "CANCELLED"];
    const methods = ["PAYSTACK", "FLUTTERWAVE", "BANK_TRANSFER", "PAYSTACK", "PAY_ON_DELIVERY"];
    for (let n = 0; n < 24; n++) {
      const picks = [products[(n * 7) % products.length], ...(n % 3 === 0 ? [products[(n * 11 + 3) % products.length]] : [])];
      const subtotal = picks.reduce((s, p) => s + p.price, 0);
      const fee = n % 4 === 0 ? 0 : [2_500, 5_000, 8_000, 9_500][n % 4];
      const status = statuses[n % statuses.length];
      const created = new Date(now - (n * 1.2 + 0.3) * 864e5);
      const paid = status !== "PENDING" && status !== "CANCELLED";
      await db.order.create({
        data: {
          orderNumber: `KTH-SAMPLE-${String(1000 + n)}`,
          userId: n % 5 === 0 ? demo.id : null,
          email: n % 5 === 0 ? demo.email : `sample${n}@example.com`,
          phone: "08030000000",
          fullName: n % 5 === 0 ? "Ada Okoro" : ["Osaro Eghosa", "Chioma Nwosu", "Tunde Adeyemi", "Efe Omoregie"][n % 4],
          addressLine1: n % 4 === 0 ? "Store pickup" : "15 Sample Street",
          city: ["Benin City", "Warri", "Lagos", "Abuja"][n % 4],
          state: ["Edo", "Delta", "Lagos", "FCT - Abuja"][n % 4],
          deliveryMethod: n % 4 === 0 ? "PICKUP" : "DELIVERY",
          subtotal,
          shippingFee: fee,
          total: subtotal + fee,
          paymentMethod: methods[n % methods.length],
          paymentStatus: paid ? "PAID" : status === "CANCELLED" ? "FAILED" : "PENDING",
          paidAt: paid ? created : null,
          status,
          createdAt: created,
          items: { create: picks.map((p) => ({ productId: p.id, name: p.name, sku: p.sku, image: p.images[0]?.url, unitPrice: p.price, quantity: 1 })) },
          events: { create: [{ status: "PENDING", note: "Order placed (sample data).", createdAt: created }, ...(status !== "PENDING" ? [{ status, createdAt: new Date(created.getTime() + 36e5 * 5) }] : [])] },
        },
      });
    }
  }

  console.log(`Done. Admin login: ${adminEmail} / ${process.env.SEED_ADMIN_PASSWORD ? "(your SEED_ADMIN_PASSWORD)" : adminPw}`);
  if (demo) console.log("Demo customer: customer@example.com / Customer!2026");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
