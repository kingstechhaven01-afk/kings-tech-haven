/** Used by GitHub checks on a throwaway database: the import must add its products and hide every old one. */
import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

const FILE = "data/kth-catalogue.csv";
const db = new PrismaClient();

/** Loading the list again must not undo what the shop owner changed in Admin. */
async function adminEditsSurvive(load: () => void) {
  const [edited, hidden, photo] = await db.product.findMany({ where: { status: "ACTIVE", price: { gt: 0 }, isFeatured: false }, orderBy: { sku: "asc" }, take: 3 });
  const own = { sku: "OWN-1", slug: "own-1", name: "Added in Admin", description: "Test", price: 5000, stock: 2, status: "ACTIVE" as const, categoryId: edited.categoryId };
  await db.product.update({ where: { id: edited.id }, data: { price: 123456, stock: 7 } });
  await db.product.update({ where: { id: hidden.id }, data: { status: "ARCHIVED" } });
  await db.productImage.deleteMany({ where: { productId: photo.id } });
  await db.productImage.create({ data: { productId: photo.id, url: "/api/media/my-own-photo", alt: "Own", sortOrder: 0 } });
  const mine = await db.product.create({ data: own as never });
  load();
  const a = await db.product.findUniqueOrThrow({ where: { id: edited.id } });
  const b = await db.product.findUniqueOrThrow({ where: { id: hidden.id } });
  const c = await db.productImage.findMany({ where: { productId: photo.id } });
  const d = await db.product.findUniqueOrThrow({ where: { id: mine.id } });
  if (a.price !== 123456 || a.stock !== 7) throw new Error("A price or stock changed in Admin was overwritten.");
  if (b.status !== "ARCHIVED") throw new Error("A product hidden in Admin came back.");
  if (c.length !== 1 || c[0].url !== "/api/media/my-own-photo") throw new Error("A photo uploaded in Admin was replaced.");
  if (d.status !== "ACTIVE") throw new Error("A product added in Admin was hidden.");
  await db.product.delete({ where: { id: mine.id } });
  await db.product.update({ where: { id: hidden.id }, data: { status: "ACTIVE" } });
  console.log("OK: prices, stock, photos and products changed in Admin survive a new price list.");
}

async function main() {
  if (!(process.env.DATABASE_URL ?? "").startsWith("file:")) throw new Error("Only run this on a local test database.");
  const before = await db.product.count({ where: { status: "ACTIVE" } });
  if (!before) throw new Error("Expected sample products before the import.");
  const made = !existsSync(FILE);
  if (made) {
    mkdirSync("data", { recursive: true });
    const rows = Array.from({ length: 60 }, (_, i) => `KTH-${String(i + 1).padStart(4, "0")},Phones,Test phone ${i + 1},100000,,,Test,`);
    writeFileSync(FILE, ["id,category,product,price_ngn,stock_status,christmas_gift,details,photos", ...rows].join("\n"));
  }
  const load = () => execSync("npx tsx scripts/import-kth-catalogue.ts --force", { stdio: "inherit" });
  try { load(); await adminEditsSurvive(load); } finally { if (made) rmSync(FILE); }
  const active = await db.product.findMany({ where: { status: "ACTIVE" }, select: { sku: true } });
  const left = active.filter((p) => !/^KTH-\d{4}$/.test(p.sku));
  const ready = await db.product.count({ where: { status: "ACTIVE", isFeatured: true, price: { gt: 0 }, stock: { gt: 0 } } });
  if (!made && ready < 3) throw new Error("The home page needs at least 3 featured products with a price.");
  if (left.length || active.length < 50) throw new Error(`${active.length} active, ${left.length} old products still showing.`);
  console.log(`OK: ${before} old products hidden, ${active.length} catalogue products live.`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
