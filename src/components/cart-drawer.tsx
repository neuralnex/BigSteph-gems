"use client";

import Link from "next/link";
import { CartLines, CartNotices, EmptyCart } from "@/components/cart-lines";
import { Modal } from "@/components/modal";
import { setCartDrawer, useCart, useCartDrawer } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const open = useCartDrawer();
  const { lines, notices, subtotalCents } = useCart();
  const close = () => setCartDrawer(false);
  const hasLines = lines.length > 0;

  return (
    <Modal open={open} onClose={close} label="Your cart" side="right">
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-baseline justify-between px-5 pt-5 pb-6">
          <h2 className="text-3xl">Your cart</h2>
          <button type="button" className="link py-2" onClick={close}>
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <CartNotices notices={notices} />
          {hasLines ? <CartLines lines={lines} onNavigate={close} /> : <EmptyCart onNavigate={close} />}
        </div>

        {hasLines ? (
          <div className="bg-sand-200 px-5 pt-5 pb-6">
            <p className="flex items-baseline justify-between">
              <span>Subtotal</span>
              <span className="sharp text-3xl tabular-nums">{formatPrice(subtotalCents)}</span>
            </p>
            <Link href="/checkout" onClick={close} className="btn btn-cobalt cut-2 mt-4 min-h-15 w-full text-lg">
              Check out
            </Link>
            <p className="mt-1.5 text-center">
              <Link href="/cart" onClick={close} className="link inline-block py-2.5">
                View cart
              </Link>
            </p>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
