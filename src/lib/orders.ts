import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabase } from "@/db/bootstrap";
import { orderItems, orders, products, productVariants } from "@/db/schema";
import { describeOption } from "@/lib/catalog";
import type { CheckoutDetails, OrderRequest } from "@/lib/checkout-schema";
import { parseOrderNumber } from "@/lib/format";
import { findDeliveryMethod } from "@/lib/shop-config";

/** Something the shopper can fix, such as an item selling out. Safe to show them. */
export class CheckoutProblem extends Error {}

type PlaceOrderInput = Omit<OrderRequest, "details"> & { details: CheckoutDetails };

export async function placeOrder(input: PlaceOrderInput) {
  await ensureDatabase();
  const repeat = await findByIdempotencyKey(input.idempotencyKey);
  if (repeat) return repeat;

  try {
    return await createOrder(input);
  } catch (error) {
    // Two identical requests raced each other. The first one won; return its order.
    if (isUniqueViolation(error)) {
      const winner = await findByIdempotencyKey(input.idempotencyKey);
      if (winner) return winner;
    }
    throw error;
  }
}

async function createOrder({ details, items, expectedTotalCents, idempotencyKey }: PlaceOrderInput) {
  const wanted = new Map<number, number>();
  for (const item of items) {
    wanted.set(item.variantId, (wanted.get(item.variantId) ?? 0) + item.quantity);
  }

  return db.transaction(async (tx) => {
    // Lock the stock rows (always in id order, so two checkouts cannot deadlock).
    const rows = await tx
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
      .where(inArray(productVariants.id, [...wanted.keys()]))
      .orderBy(asc(productVariants.id))
      .for("update", { of: productVariants });

    if (rows.length !== wanted.size) {
      throw new CheckoutProblem("Something in your cart is no longer sold. We have updated your cart.");
    }

    let subtotalCents = 0;
    const lines = rows.map((row) => {
      const quantity = wanted.get(row.variantId) ?? 0;
      const option = describeOption(row.optionName, row.label);
      if (row.stock < quantity) {
        const title = option ? `${row.name} (${option})` : row.name;
        throw new CheckoutProblem(
          row.stock === 0
            ? `${title} has just sold out. We have updated your cart.`
            : `Only ${row.stock} of ${title} left. We have updated your cart.`,
        );
      }
      const unitPriceCents = row.priceCents + row.priceDeltaCents;
      subtotalCents += unitPriceCents * quantity;
      return {
        variantId: row.variantId,
        slug: row.slug,
        name: row.name,
        option,
        imageSrc: row.images[0]?.src ?? "",
        unitPriceCents,
        quantity,
      };
    });

    const deliveryCents = findDeliveryMethod(details.deliveryMethod)?.costCents ?? 0;
    const totalCents = subtotalCents + deliveryCents;
    if (totalCents !== expectedTotalCents) {
      throw new CheckoutProblem("A price in your cart has changed. Check the new total, then place your order again.");
    }

    const [order] = await tx
      .insert(orders)
      .values({
        token: randomBytes(18).toString("base64url"),
        idempotencyKey,
        email: details.email,
        phone: details.phone || null,
        fullName: details.fullName,
        addressLine1: details.addressLine1,
        addressLine2: details.addressLine2 || null,
        city: details.city,
        region: details.region || null,
        postalCode: details.postalCode || null,
        countryCode: details.country,
        deliveryMethod: details.deliveryMethod,
        giftNote: details.giftNote || null,
        subtotalCents,
        deliveryCents,
        totalCents,
      })
      .returning({ id: orders.id, token: orders.token });

    await tx.insert(orderItems).values(lines.map((line) => ({ ...line, orderId: order.id })));
    for (const line of lines) {
      await tx
        .update(productVariants)
        .set({ stock: sql`${productVariants.stock} - ${line.quantity}` })
        .where(eq(productVariants.id, line.variantId));
    }
    return { token: order.token };
  });
}

export async function getOrder(token: string) {
  await ensureDatabase();
  const [order] = await db.select().from(orders).where(eq(orders.token, token)).limit(1);
  if (!order) return null;
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .orderBy(asc(orderItems.id));
  return { ...order, items };
}

/** Needs both the order number and the email, so numbers alone reveal nothing. */
export async function findOrderToken(orderNumber: string, email: string) {
  const id = parseOrderNumber(orderNumber);
  if (id === null) return null;
  await ensureDatabase();
  const [order] = await db
    .select({ token: orders.token })
    .from(orders)
    .where(and(eq(orders.id, id), eq(sql`lower(${orders.email})`, email.trim().toLowerCase())))
    .limit(1);
  return order?.token ?? null;
}

async function findByIdempotencyKey(key: string) {
  const [order] = await db
    .select({ token: orders.token })
    .from(orders)
    .where(eq(orders.idempotencyKey, key))
    .limit(1);
  return order ?? null;
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { code, cause } = error as { code?: unknown; cause?: unknown };
  return code === "23505" || isUniqueViolation(cause);
}
