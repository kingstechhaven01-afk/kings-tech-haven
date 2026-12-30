// Picks the database type from DATABASE_URL so nobody has to edit prisma/schema.prisma by hand:
// "postgres://..." or "postgresql://..." -> PostgreSQL (live site), "file:..." -> SQLite (your computer).
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const url = process.env.DATABASE_URL ?? "";
// A host may keep DATABASE_URL secret until the site runs. With no address and no local .env file, assume the live kind.
const onHost = !url && !existsSync(new URL("../.env", import.meta.url));
const provider = /^postgres(ql)?:\/\//.test(url) || onHost ? "postgresql" : "sqlite";
const file = new URL("../prisma/schema.prisma", import.meta.url);
const schema = readFileSync(file, "utf8");
const next = schema.replace(/(datasource db \{\s*provider\s*=\s*)"[a-z]+"/, `$1"${provider}"`);
if (next !== schema) writeFileSync(file, next);
console.log(`Database provider: ${provider}`);
