import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { dbClient?: ReturnType<typeof postgres> };

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalForDb.dbClient) {
    globalForDb.dbClient = postgres(url, { prepare: false, max: 5 });
  }
  return drizzle(globalForDb.dbClient, { schema });
}

export const db = createClient();

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL && db);
}