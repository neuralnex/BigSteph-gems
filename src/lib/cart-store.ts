"use client";

import { useSyncExternalStore } from "react";
import { formatPrice } from "@/lib/format";

/**
 * The cart lives in the browser (localStorage), so it opens instantly and
 * survives a reload. Prices and stock shown here are a copy: they are refreshed
 * from the server when the cart opens, and the server has the final say when an
 * order is placed.
 */
export type CartVariant = {
  variantId: number;
  slug: string;
  name: string;
  /** e.g. "Ring size: 7". Null when the product has only one version. */
  option: string | null;
  image: string;
  unitPriceCents: number;
  stock: number;
};
export type CartLine = CartVariant & { quantity: number };

const STORAGE_KEY = "bigsteph-gems-cart";
const NO_LINES: CartLine[] = [];
const NO_NOTICES: string[] = [];

let lines: CartLine[] = NO_LINES;
let notices: string[] = NO_NOTICES;
let drawerOpen = false;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Partial<CartLine>;
  return (
    Number.isInteger(line.variantId) &&
    Number.isInteger(line.quantity) &&
    Number(line.quantity) > 0 &&
    Number.isInteger(line.unitPriceCents) &&
    Number.isInteger(line.stock) &&
    typeof line.slug === "string" &&
    typeof line.name === "string" &&
    typeof line.image === "string"
  );
}

function readStorage(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isCartLine) : NO_LINES;
  } catch {
    return NO_LINES;
  }
}

function getLines() {
  if (!loaded) {
    loaded = true;
    lines = readStorage();
    // Keep other open tabs in step.
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      lines = readStorage();
      emit();
    });
  }
  return lines;
}

function save(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked or full. The cart still works until the tab closes.
  }
  emit();
}

export function useCart() {
  const current = useSyncExternalStore(subscribe, getLines, () => NO_LINES);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const messages = useSyncExternalStore(
    subscribe,
    () => notices,
    () => NO_NOTICES,
  );
  return {
    lines: current,
    /** False until the saved cart has been read, to avoid flashing "empty". */
    ready,
    notices: messages,
    count: current.reduce((total, line) => total + line.quantity, 0),
    subtotalCents: current.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0),
  };
}

export function useCartDrawer() {
  return useSyncExternalStore(
    subscribe,
    () => drawerOpen,
    () => false,
  );
}

export function setCartDrawer(open: boolean) {
  drawerOpen = open;
  emit();
  if (open) void refreshCart();
}

export function addToCart(variant: CartVariant) {
  const existing = getLines().find((line) => line.variantId === variant.variantId);
  const quantity = Math.min((existing?.quantity ?? 0) + 1, variant.stock);
  if (quantity < 1) return;
  const line = { ...variant, quantity };
  save(
    existing
      ? lines.map((item) => (item.variantId === variant.variantId ? line : item))
      : [...lines, line],
  );
}

export function setQuantity(variantId: number, quantity: number) {
  save(
    getLines()
      .map((line) =>
        line.variantId === variantId
          ? { ...line, quantity: Math.min(Math.max(quantity, 0), line.stock) }
          : line,
      )
      .filter((line) => line.quantity > 0),
  );
}

export function removeFromCart(variantId: number) {
  save(getLines().filter((line) => line.variantId !== variantId));
}

export function clearCart() {
  notices = NO_NOTICES;
  save([]);
}

/** Pulls current prices and stock, and tells the shopper about anything that moved. */
export async function refreshCart() {
  const ids = getLines().map((line) => line.variantId);
  if (ids.length === 0) {
    if (notices.length > 0) {
      notices = NO_NOTICES;
      emit();
    }
    return;
  }

  let fresh: CartVariant[];
  try {
    const response = await fetch(`/api/variants?ids=${ids.join(",")}`, { cache: "no-store" });
    if (!response.ok) return;
    fresh = ((await response.json()) as { variants: CartVariant[] }).variants;
  } catch {
    return; // Offline. Checkout verifies everything again.
  }

  const byId = new Map(fresh.map((variant) => [variant.variantId, variant]));
  const changes: string[] = [];
  const next = getLines().flatMap((line) => {
    if (!ids.includes(line.variantId)) return [line]; // Added while we were waiting.
    const title = line.option ? `${line.name} (${line.option})` : line.name;
    const variant = byId.get(line.variantId);
    if (!variant || variant.stock === 0) {
      changes.push(`${title} has sold out, so we took it out of your cart.`);
      return [];
    }
    if (variant.stock < line.quantity) {
      changes.push(`Only ${variant.stock} of ${title} left, so we changed your quantity.`);
    }
    if (variant.unitPriceCents !== line.unitPriceCents) {
      changes.push(
        `${title} went from ${formatPrice(line.unitPriceCents)} to ${formatPrice(variant.unitPriceCents)}.`,
      );
    }
    return [{ ...variant, quantity: Math.min(line.quantity, variant.stock) }];
  });
  notices = changes.length > 0 ? changes : NO_NOTICES;
  save(next);
}
