import path from "node:path";
import { sql } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { db, hasDatabase } from "@/db";
import { products, productVariants } from "@/db/schema";
import { seedProducts } from "@/db/seed-data";

let ready: Promise<void> | null = null;

/**
 * Makes sure the shop never opens on an empty database: creates the tables if
 * they are missing, and stocks the starter catalogue if there are no products.
 * Runs once per server process; a failure is retried on the next request.
 */
export function ensureDatabase() {
  ready ??= prepare().catch((error: unknown) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function prepare() {
  if (!hasDatabase) {
    throw new Error("DATABASE_URL is not set. Add a Postgres connection string, then redeploy.");
  }
  if (await isStocked(db)) return;

  await db.transaction(async (tx) => {
    // Many servers can start at once. The first one does the work and the rest wait for it.
    await tx.execute(sql`select pg_advisory_xact_lock(724311)`);
    if (await isStocked(tx)) return;

    if (!(await hasTables(tx))) {
      const migrations = readMigrationFiles({ migrationsFolder: path.join(process.cwd(), "drizzle") });
      for (const statement of migrations.flatMap((migration) => migration.sql)) {
        await tx.execute(sql.raw(statement));
      }
    }

    for (const [index, seed] of seedProducts.entries()) {
      const [row] = await tx
        .insert(products)
        .values({
          slug: seed.slug,
          name: seed.name,
          category: seed.category,
          metal: seed.metal,
          stone: seed.stone ?? null,
          material: seed.material,
          summary: seed.summary,
          description: seed.description,
          priceCents: seed.price * 100,
          optionName: seed.optionName ?? null,
          images: seed.photos.map((alt, photo) => ({
            src: `/photos/${seed.slug}-${photo + 1}.webp`,
            alt,
            width: 1200,
            height: 1500,
          })),
          specs: seed.specs,
          position: (index + 1) * 10,
          isPick: seed.isPick ?? false,
        })
        .returning({ id: products.id });

      await tx.insert(productVariants).values(
        seed.variants.map((variant, position) => ({
          productId: row.id,
          label: variant.label,
          position,
          priceDeltaCents: variant.extraCents ?? 0,
          stock: variant.stock,
        })),
      );
    }
  });
}

type Connection = Pick<typeof db, "execute" | "select">;

async function hasTables(connection: Connection) {
  // Reads the table list itself. The shorter to_regclass() can answer from a cache that is
  // older than the lock above, and a server that waited its turn would create everything twice.
  const { rows } = await connection.execute<{ found: boolean }>(
    sql`select exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'products') as found`,
  );
  return rows[0]?.found ?? false;
}

async function isStocked(connection: Connection) {
  if (!(await hasTables(connection))) return false;
  const existing = await connection.select({ id: products.id }).from(products).limit(1);
  return existing.length > 0;
}
