// Vercel build. Only PRODUCTION builds may change the shop database (tables, catalogue).
// Preview builds (other branches, pull requests) just build the site, so testing never edits live products.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
if (process.env.VERCEL_ENV === "production") {
  run("npm run deploy-build");
} else {
  run("node scripts/prepare-db.mjs");
  run("npx prisma generate");
  run("npx next build");
}
