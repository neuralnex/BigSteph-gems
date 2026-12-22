"use client";

import Image from "next/image";
import Link from "next/link";
import { removeFromCart, setQuantity, type CartLine } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export function CartLines({ lines, onNavigate }: { lines: CartLine[]; onNavigate?: () => void }) {
  return (
    <ul className="space-y-6">
      {lines.map((line) => (
        <li key={line.variantId} className="grid grid-cols-[5.5rem_1fr] gap-4">
          <Link
            href={`/product/${line.slug}`}
            onClick={onNavigate}
            tabIndex={-1}
            aria-hidden="true"
            className="relative block aspect-4/5 overflow-hidden bg-sand-200 cut-2"
          >
            <Image src={line.image} alt="" fill sizes="88px" className="object-cover" />
          </Link>
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Link
                  href={`/product/${line.slug}`}
                  onClick={onNavigate}
                  className="font-medium transition-colors hover:text-cobalt-600"
                >
                  {line.name}
                </Link>
                {line.option ? <p className="text-sm text-muted">{line.option}</p> : null}
              </div>
              <p className="tabular-nums">{formatPrice(line.unitPriceCents * line.quantity)}</p>
            </div>
            <div className="mt-auto flex items-end justify-between gap-4 pt-3">
              <Stepper line={line} />
              <button
                type="button"
                className="link py-2"
                aria-label={`Remove ${line.name} from cart`}
                onClick={() => removeFromCart(line.variantId)}
              >
                Remove
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Stepper({ line }: { line: CartLine }) {
  const button =
    "grid size-11 place-items-center text-xl transition-colors enabled:hover:text-cobalt-600 disabled:opacity-35";
  const atLimit = line.quantity >= line.stock;
  return (
    <div>
      <div
        role="group"
        aria-label={`Quantity of ${line.name}`}
        className="cut-2 inline-flex items-center bg-sand-200"
      >
        <button
          type="button"
          className={button}
          aria-label="One fewer"
          disabled={line.quantity <= 1}
          onClick={() => setQuantity(line.variantId, line.quantity - 1)}
        >
          &minus;
        </button>
        <span className="min-w-6 text-center tabular-nums" aria-live="polite">
          {line.quantity}
        </span>
        <button
          type="button"
          className={button}
          aria-label="One more"
          disabled={atLimit}
          onClick={() => setQuantity(line.variantId, line.quantity + 1)}
        >
          +
        </button>
      </div>
      {atLimit ? <p className="mt-1.5 text-sm text-muted">That is all we have</p> : null}
    </div>
  );
}

/** Anything that changed since the shopper last looked: sold out, new price, fewer left. */
export function CartNotices({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;
  return (
    <div role="status" className="mb-6 bg-sand-200 px-5 py-4 cut-2">
      {notices.map((notice) => (
        <p key={notice}>{notice}</p>
      ))}
    </div>
  );
}

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div>
      <p className="sharp text-4xl">Your cart is empty</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/shop/jewelry" onClick={onNavigate} className="btn btn-cobalt cut-2">
          Shop jewelry
        </Link>
        <Link href="/shop/watches" onClick={onNavigate} className="btn btn-cobalt cut-2">
          Shop watches
        </Link>
      </div>
    </div>
  );
}
