import "server-only";
import { cache } from "react";
import { and, asc, desc, eq, gte, inArray, lt, ne, notInArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabase } from "@/db/bootstrap";
import { products, productVariants, type ProductImage } from "@/db/schema";
import type { CartVariant } from "@/lib/cart-store";
import {
  priceBands,
  type CategoryId,
  type MetalId,
  type PriceBandId,
  type SortId,
  type StoneId,
} from "@/lib/shop-config";

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  material: string;
  priceCents: number;
  images: ProductImage[];
  stone: StoneId | null;
  /** Units left across every size. */
  stock: number;
  /** True when some options cost more than the listed price. */
  hasPriceRange: boolean;
};

export type ProductQuery = {
  categories?: readonly CategoryId[] | null;
  metal?: MetalId;
  stone?: StoneId;
  price?: PriceBandId;
  search?: string;
  sort?: SortId;
  picksOnly?: boolean;
  limit?: number;
};

export async function listProducts(query: ProductQuery = {}): Promise<ProductCardData[]> {
  const conditions: (SQL | undefined)[] = [];
  if (query.categories) conditions.push(inArray(products.category, [...query.categories]));
  if (query.metal) conditions.push(eq(products.metal, query.metal));
  if (query.stone) conditions.push(eq(products.stone, query.stone));
  if (query.picksOnly) conditions.push(eq(products.isPick, true));
  if (query.search) conditions.push(matchesSearch(query.search));
  if (query.price) {
    const band = priceBands.find((option) => option.id === query.price);
    if (band) {
      conditions.push(gte(products.priceCents, band.min));
      if (band.max !== null) conditions.push(lt(products.priceCents, band.max));
    }
  }
  return selectCards(and(...conditions), orderFor(query.sort), query.limit);
}

/** Pieces to show under a product: same metal from other categories, or other watches. */
export async function listCompanions(product: { id: number; category: CategoryId; metal: MetalId }) {
  const limit = 4;
  if (product.category === "watches") {
    return selectCards(
      and(eq(products.category, "watches"), ne(products.id, product.id)),
      orderFor("featured"),
      limit,
    );
  }

  const matches = await selectCards(
    and(
      eq(products.metal, product.metal),
      ne(products.category, product.category),
      ne(products.id, product.id),
    ),
    orderFor("featured"),
    limit,
  );
  if (matches.length === limit) return matches;

  const extras = await selectCards(
    and(
      eq(products.category, product.category),
      notInArray(products.id, [product.id, ...matches.map((match) => match.id)]),
    ),
    orderFor("featured"),
    limit - matches.length,
  );
  return [...matches, ...extras];
}

export const getProduct = cache(async (slug: string) => {
  await ensureDatabase();
  const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  if (!product) return null;

  const variants = await db
    .select({
      id: productVariants.id,
      label: productVariants.label,
      priceDeltaCents: productVariants.priceDeltaCents,
      stock: productVariants.stock,
    })
    .from(productVariants)
    .where(eq(productVariants.productId, product.id))
    .orderBy(asc(productVariants.position), asc(productVariants.id));

  return { ...product, variants };
});
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProduct>>>;

/** Just enough about each piece in a section to know which filters would find something. */
export async function listFilterRows(categories: readonly CategoryId[] | null, search?: string) {
  await ensureDatabase();
  return db
    .select({ metal: products.metal, stone: products.stone, priceCents: products.priceCents })
    .from(products)
    .where(
      and(
        categories ? inArray(products.category, [...categories]) : undefined,
        search ? matchesSearch(search) : undefined,
      ),
    );
}

/** Current price and stock for whatever is sitting in a cart. */
export async function getCartVariants(variantIds: number[]): Promise<CartVariant[]> {
  if (variantIds.length === 0) return [];
  await ensureDatabase();
  const rows = await db
    .select({
      variantId: productVariants.id,
      label: productVariants.label,
      stock: productVariants.stock,
      priceDeltaCents: productVariants.priceDeltaCents,
      slug: products.slug,
      name: products.name,
      optionName: products.optionName,
      priceCents: products.priceCents,
      images: products.images,
    })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .where(inArray(productVariants.id, variantIds));

  return rows.map((row) => ({
    variantId: row.variantId,
    slug: row.slug,
    name: row.name,
    option: describeOption(row.optionName, row.label),
    image: row.images[0]?.src ?? "",
    unitPriceCents: row.priceCents + row.priceDeltaCents,
    stock: row.stock,
  }));
}

export function describeOption(optionName: string | null, label: string) {
  return optionName ? `${optionName}: ${label}` : null;
}

async function selectCards(where: SQL | undefined, order: SQL[], limit = 200): Promise<ProductCardData[]> {
  await ensureDatabase();
  const totals = db
    .select({
      productId: productVariants.productId,
      stock: sql<number>`sum(${productVariants.stock})::int`.as("stock_total"),
      hasPriceRange: sql<boolean>`max(${productVariants.priceDeltaCents}) > 0`.as("has_price_range"),
    })
    .from(productVariants)
    .groupBy(productVariants.productId)
    .as("totals");

  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      material: products.material,
      priceCents: products.priceCents,
      images: products.images,
      stone: products.stone,
      stock: totals.stock,
      hasPriceRange: totals.hasPriceRange,
    })
    .from(products)
    .leftJoin(totals, eq(totals.productId, products.id))
    .where(where)
    .orderBy(...order)
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    stock: row.stock ?? 0,
    hasPriceRange: row.hasPriceRange ?? false,
  }));
}

function orderFor(sort: ProductQuery["sort"] = "featured"): SQL[] {
  switch (sort) {
    case "price-asc":
      return [asc(products.priceCents), asc(products.position)];
    case "price-desc":
      return [desc(products.priceCents), asc(products.position)];
    case "name":
      return [asc(products.name)];
    default:
      return [asc(products.position), asc(products.id)];
  }
}

/** Every word must start a word in the listing, so "ring" does not find earrings. */
function matchesSearch(search: string): SQL | undefined {
  const words = search.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.slice(0, 8) ?? [];
  const listing = sql`concat_ws(' ', ${products.name}, ${products.material}, ${products.category}, ${products.metal}, ${products.stone})`;
  return and(
    ...words.map((word) => {
      const stem = word.length > 3 ? word.replace(/s$/, "") : word;
      return sql`${listing} ~* ${`\\m${stem}`}`;
    }),
  );
}
