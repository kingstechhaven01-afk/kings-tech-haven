// Picks the database type from DATABASE_URL so nobody has to edit prisma/schema.prisma by hand:
// "postgres://..." or "postgresql://..." -> PostgreSQL (live site), "file:..." -> SQLite (your computer).
import { readFileSync, writeFileSync } from "node:fs";

const url = process.env.DATABASE_URL ?? "";
// Amazon (Amplify) builds always use the live kind of database, even if the address is only given to the running site.
const onHost = !!(process.env.AWS_APP_ID || process.env.AWS_BRANCH || process.env.AMPLIFY_APP_ID || process.env.CODEBUILD_BUILD_ID);
const provider = /^postgres(ql)?:\/\//.test(url) || (!url && onHost) ? "postgresql" : "sqlite";
const file = new URL("../prisma/schema.prisma", import.meta.url);
const schema = readFileSync(file, "utf8");
const next = schema.replace(/(datasource db \{\s*provider\s*=\s*)"[a-z]+"/, `$1"${provider}"`);
if (next !== schema) writeFileSync(file, next);
console.log(`Database provider: ${provider}`);
