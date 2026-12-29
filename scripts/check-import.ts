/** Used by GitHub checks on a throwaway database: the import must add its products and hide every old one. */
import { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

const FILE = "data/kth-catalogue.csv";
const db = new PrismaClient();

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
  try { execSync("npx tsx scripts/import-kth-catalogue.ts --force", { stdio: "inherit" }); } finally { if (made) rmSync(FILE); }
  const active = await db.product.findMany({ where: { status: "ACTIVE" }, select: { sku: true } });
  const left = active.filter((p) => !/^KTH-\d{4}$/.test(p.sku));
  const ready = await db.product.count({ where: { status: "ACTIVE", isFeatured: true, price: { gt: 0 }, stock: { gt: 0 } } });
  if (!made && ready < 3) throw new Error("The home page needs at least 3 featured products with a price.");
  if (left.length || active.length < 50) throw new Error(`${active.length} active, ${left.length} old products still showing.`);
  console.log(`OK: ${before} old products hidden, ${active.length} catalogue products live.`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
