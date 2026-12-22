import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/** Vercel's Neon integration sets DATABASE_URL. Some other hosts call it POSTGRES_URL. */
const databaseUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

export const hasDatabase = Boolean(databaseUrl);

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

// Creating the pool does not connect, so the site can be built before a database exists.
export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
