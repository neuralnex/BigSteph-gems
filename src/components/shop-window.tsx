import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";

type ShopWindowProps = {
  href: string;
  title: string;
  /** The piece on display. */
  product: ProductCardData;
  /** CSS object-position, to keep the piece in view as the window changes shape. */
  focus: string;
  /** Nudges the piece to the right on phones, to leave room for the title. */
  shift?: boolean;
};

/** One display window of the shopfront. The whole window is the way in. */
export function ShopWindow({ href, title, product, focus, shift }: ShopWindowProps) {
  const photo = product.images[0];
  return (
    <Link
      href={href}
      className="group relative block min-h-68 overflow-hidden bg-terracotta-600 text-sand-50 cut-6 focus-visible:-outline-offset-8 focus-visible:outline-sand-50 md:max-lg:aspect-4/5"
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        loading="eager"
        fetchPriority="high"
        className={`object-cover transition-transform duration-1000 ease-settle group-hover:scale-[1.03] ${
          shift ? "max-md:w-[122%]! max-md:max-w-none" : ""
        }`}
        style={{ objectPosition: focus }}
      />
      <span className="sharp absolute bottom-5 left-5 text-[clamp(2rem,3.7vw,4rem)] md:bottom-7 md:left-8">
        {title}
      </span>
    </Link>
  );
}
