import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { CategoryId, DeliveryMethodId, MetalId, StoneId } from "../lib/shop-config";

export type ProductImage = { src: string; alt: string; width: number; height: number };
export type ProductSpec = { label: string; value: string };

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").$type<CategoryId>().notNull(),
    metal: text("metal").$type<MetalId>().notNull(),
    stone: text("stone").$type<StoneId>(),
    /** One line under the name, e.g. "18k yellow gold, diamonds". */
    material: text("material").notNull(),
    summary: text("summary").notNull(),
    description: text("description").notNull(),
    priceCents: integer("price_cents").notNull(),
    /** What the variants differ by, e.g. "Ring size". Null when there is only one. */
    optionName: text("option_name"),
    images: jsonb("images").$type<ProductImage[]>().notNull(),
    specs: jsonb("specs").$type<ProductSpec[]>().notNull(),
    /** Order in the shop. Lower comes first. */
    position: integer("position").notNull().default(1000),
    isPick: boolean("is_pick").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("products_category_idx").on(table.category)],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    position: integer("position").notNull().default(0),
    /** Added to the product price, e.g. for a larger stone or longer strand. */
    priceDeltaCents: integer("price_delta_cents").notNull().default(0),
    stock: integer("stock").notNull().default(0),
  },
  (table) => [
    index("product_variants_product_idx").on(table.productId),
    check("product_variants_stock_check", sql`${table.stock} >= 0`),
  ],
);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  /** Unguessable id used in the receipt link. */
  token: text("token").notNull().unique(),
  /** Sent by the checkout so a retried request never creates a second order. */
  idempotencyKey: uuid("idempotency_key").notNull().unique(),
  status: text("status").notNull().default("placed"),
  /** "test" until a payment provider is connected. */
  paymentStatus: text("payment_status").notNull().default("test"),
  email: text("email").notNull(),
  phone: text("phone"),
  fullName: text("full_name").notNull(),
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  city: text("city").notNull(),
  region: text("region"),
  postalCode: text("postal_code"),
  countryCode: text("country_code").notNull(),
  deliveryMethod: text("delivery_method").$type<DeliveryMethodId>().notNull(),
  giftNote: text("gift_note"),
  subtotalCents: integer("subtotal_cents").notNull(),
  deliveryCents: integer("delivery_cents").notNull(),
  totalCents: integer("total_cents").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A copy of what was bought, so later catalogue edits never rewrite old orders. */
export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    option: text("option"),
    imageSrc: text("image_src").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export type Product = typeof products.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
