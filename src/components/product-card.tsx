import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { LinkPending } from "@/components/link-pending";
import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

type ProductCardProps = {
  product: ProductCardData;
  sizes: string;
  /** Fills a two-by-two space on wide screens. */
  large?: boolean;
  eager?: boolean;
};

export function ProductCard({ product, sizes, large, eager }: ProductCardProps) {
  const [photo, closeUp] = product.images;
  return (
    <Link href={`/product/${product.slug}`} className="group flex h-full flex-col">
      <ViewTransition name={`photo-${product.slug}`} share="photo" default="none">
        <span
          className={`relative block aspect-4/5 overflow-hidden bg-sand-200 cut-4 ${
            large ? "lg:aspect-auto lg:min-h-0 lg:flex-1" : ""
          }`}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            className="object-cover"
          />
          {closeUp ? (
            <Image src={closeUp.src} alt="" fill sizes={sizes} className="close-up object-cover" />
          ) : null}
          <LinkPending />
          <StockNote stock={product.stock} />
        </span>
      </ViewTransition>
      <span className="mt-3.5 flex justify-between gap-x-4 leading-snug max-md:flex-col md:items-baseline">
        <span className="font-medium transition-colors group-hover:text-cobalt-600">{product.name}</span>
        <span className="whitespace-nowrap tabular-nums">
          {product.hasPriceRange ? "From " : ""}
          {formatPrice(product.priceCents)}
        </span>
      </span>
    </Link>
  );
}

function StockNote({ stock }: { stock: number }) {
  if (stock > 2) return null;
  return (
    <span className="absolute bottom-4 left-0 bg-sand-50 py-1.5 pr-3.5 pl-4 text-sm font-medium">
      {stock === 0 ? "Sold out" : "Almost gone"}
    </span>
  );
}
