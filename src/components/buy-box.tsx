"use client";

import { useRef, useState, type FormEvent } from "react";
import { Modal } from "@/components/modal";
import { RingSizeFinder } from "@/components/ring-size-finder";
import { addToCart, setCartDrawer, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

type Variant = { id: number; label: string; priceDeltaCents: number; stock: number };

type BuyBoxProps = {
  product: {
    slug: string;
    name: string;
    priceCents: number;
    optionName: string | null;
    image: string;
  };
  variants: Variant[];
};

export function BuyBox({ product, variants }: BuyBoxProps) {
  const { optionName } = product;
  const isRing = optionName === "Ring size";
  const inStock = variants.some((variant) => variant.stock > 0);
  const [selectedId, setSelectedId] = useState<number | null>(() =>
    isRing ? null : (bestStocked(variants)?.id ?? null),
  );
  const [needsChoice, setNeedsChoice] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const options = useRef<HTMLFieldSetElement>(null);
  const { lines } = useCart();

  const selected = variants.find((variant) => variant.id === selectedId) ?? null;
  const alreadyInCart = lines.find((line) => line.variantId === selectedId)?.quantity ?? 0;
  const cartHasAll = selected !== null && alreadyInCart >= selected.stock;
  const hasPriceRange = variants.some((variant) => variant.priceDeltaCents > 0);

  function choose(id: number) {
    setSelectedId(id);
    setNeedsChoice(false);
  }

  /** Returns a message when the size cannot be chosen, or null when it worked. */
  function chooseSize(size: string) {
    const match = variants.find((variant) => variant.label === size);
    if (!match) {
      return `This ring comes in sizes ${variants[0].label} to ${variants[variants.length - 1].label}, so size ${size} is not one we stock.`;
    }
    if (match.stock === 0) return `Size ${size} is sold out right now.`;
    choose(match.id);
    setGuideOpen(false);
    return null;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      setNeedsChoice(true);
      options.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
      return;
    }
    addToCart({
      variantId: selected.id,
      slug: product.slug,
      name: product.name,
      option: optionName ? `${optionName}: ${selected.label}` : null,
      image: product.image,
      unitPriceCents: product.priceCents + selected.priceDeltaCents,
      stock: selected.stock,
    });
    setCartDrawer(true);
  }

  return (
    <form onSubmit={submit}>
      <p className="sharp text-3xl tabular-nums" aria-live="polite">
        {!selected && hasPriceRange ? "From " : ""}
        {formatPrice(product.priceCents + (selected?.priceDeltaCents ?? 0))}
      </p>

      {optionName ? (
        <fieldset ref={options} className="mt-7" aria-describedby={needsChoice ? "choose-first" : undefined}>
          <div className="flex items-baseline justify-between gap-4">
            <legend className="float-left font-medium">{optionName}</legend>
            {isRing ? (
              <button type="button" className="link py-1" onClick={() => setGuideOpen(true)}>
                Find your size
              </button>
            ) : null}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {variants.map((variant) => (
              <label key={variant.id} className="relative">
                <input
                  type="radio"
                  name="variant"
                  value={variant.id}
                  checked={variant.id === selectedId}
                  disabled={variant.stock === 0}
                  onChange={() => choose(variant.id)}
                  className="peer absolute inset-0 size-full cursor-pointer appearance-none disabled:cursor-not-allowed"
                />
                <span className="cut-2 pointer-events-none grid min-h-13 min-w-13 place-items-center bg-white px-4 transition-colors peer-checked:bg-cobalt-600 peer-checked:text-white peer-enabled:peer-hover:not-peer-checked:bg-sand-200 peer-disabled:bg-sand-200 peer-disabled:opacity-50">
                  {variant.label}
                </span>
                {variant.stock === 0 ? <span className="sr-only">Sold out</span> : null}
              </label>
            ))}
          </div>
          {needsChoice ? (
            <p id="choose-first" role="alert" className="mt-3 text-terracotta-700">
              Choose a {optionName.toLowerCase()} first
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <button
        type="submit"
        className="btn btn-cobalt cut-2 mt-6 min-h-15 w-full text-lg"
        disabled={!inStock || cartHasAll}
      >
        {!inStock ? "Sold out" : cartHasAll ? "All we have is in your cart" : "Add to cart"}
      </button>
      <p className="mt-3 min-h-6 text-muted" aria-live="polite">
        {selected ? stockMessage(selected.stock) : null}
      </p>

      {isRing ? (
        <Modal open={guideOpen} onClose={() => setGuideOpen(false)} label="Find your ring size" side="center">
          <div className="p-5 sm:p-7">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h2 className="text-3xl">Find your ring size</h2>
              <button type="button" className="link py-2" onClick={() => setGuideOpen(false)}>
                Close
              </button>
            </div>
            <RingSizeFinder onChoose={chooseSize} />
          </div>
        </Modal>
      ) : null}
    </form>
  );
}

/**
 * The size we keep most of is usually the common one, so it makes a good start.
 * Rings are the exception: a wrong size is a costly mistake, so nothing is chosen.
 */
function bestStocked(variants: Variant[]) {
  return variants
    .filter((variant) => variant.stock > 0)
    .reduce<Variant | null>((best, variant) => (best && best.stock >= variant.stock ? best : variant), null);
}

function stockMessage(stock: number) {
  if (stock === 0) return "Sold out";
  return stock <= 2 ? "In stock, almost gone" : "In stock";
}
