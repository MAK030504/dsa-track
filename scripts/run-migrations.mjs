import { readFileSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const sql = readFileSync(new URL("../migrations/001_initial.sql", import.meta.url), "utf8");
const db = postgres(url, { max: 1 });
try {
  await db.unsafe(sql);
  console.log("Migrations applied.");
} finally {
  await db.end({ timeout: 5 });
}