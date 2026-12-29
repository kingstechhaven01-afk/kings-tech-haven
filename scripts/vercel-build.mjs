// Vercel build. Only PRODUCTION builds may change the shop database (tables, catalogue).
// Preview builds (other branches, pull requests) never edit live products: with DATABASE_URL="file:./preview.db"
// they fill a throwaway sample shop that is shipped, read-only, with that preview.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
if (process.env.VERCEL_ENV === "production") {
  run("npm run deploy-build");
} else {
  run("node scripts/prepare-db.mjs");
  run("npx prisma generate");
  if ((process.env.DATABASE_URL ?? "").startsWith("file:")) {
    run("npx prisma db push --skip-generate");
    run("npx tsx prisma/seed.ts");
    run("npx tsx scripts/import-kth-catalogue.ts --force");
  }
  run("npx next build");
}
