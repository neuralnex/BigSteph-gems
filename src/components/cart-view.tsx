"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CartLines, CartNotices, EmptyCart } from "@/components/cart-lines";
import { refreshCart, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export function CartView() {
  const { lines, ready, notices, subtotalCents } = useCart();

  useEffect(() => {
    void refreshCart();
  }, []);

  if (!ready) return <div className="min-h-[60svh]" aria-busy="true" />;

  if (lines.length === 0) {
    return (
      <div className="min-h-[60svh] px-gutter py-14">
        <h1 className="sr-only">Your cart</h1>
        <CartNotices notices={notices} />
        <EmptyCart />
      </div>
    );
  }

  return (
    <div className="px-gutter pt-6 pb-24 md:pt-10">
      <h1 className="text-[clamp(3rem,9vw,8.5rem)] text-terracotta-600">Your cart</h1>
      <div className="mt-8 grid gap-x-16 gap-y-10 md:mt-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <CartNotices notices={notices} />
          <CartLines lines={lines} />
        </div>
        <section aria-label="Summary" className="self-start bg-sand-200 p-6 cut-4 lg:sticky lg:top-22">
          <p className="flex items-baseline justify-between">
            <span>Subtotal</span>
            <span className="sharp text-4xl tabular-nums">{formatPrice(subtotalCents)}</span>
          </p>
          <p className="mt-1 text-muted">Free delivery in the US</p>
          <Link href="/checkout" className="btn btn-cobalt cut-2 mt-5 min-h-15 w-full text-lg">
            Check out
          </Link>
        </section>
      </div>
    </div>
  );
}
