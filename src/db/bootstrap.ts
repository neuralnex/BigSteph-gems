import path from "node:path";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { products, productVariants } from "@/db/schema";
import { seedProducts, smallCloseUps } from "@/db/seed-data";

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
  const { rows } = await db.execute<{ name: string | null }>(
    sql`select to_regclass('public.products')::text as name`,
  );
  if (!rows[0]?.name) {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  }

  await db.transaction(async (tx) => {
    // Two servers starting together must not both stock the shelves.
    await tx.execute(sql`select pg_advisory_xact_lock(724311)`);
    const existing = await tx.select({ id: products.id }).from(products).limit(1);
    if (existing.length > 0) return;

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
          images: seed.photos.map((alt, photo) => {
            const small = photo > 0 && smallCloseUps.has(seed.slug);
            return {
              src: `/photos/${seed.slug}-${photo + 1}.webp`,
              alt,
              width: small ? 1200 : 1600,
              height: small ? 1500 : 2000,
            };
          }),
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
