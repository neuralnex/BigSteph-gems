import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/buy-box";
import { Gallery } from "@/components/gallery";
import { ProductCard } from "@/components/product-card";
import { getProduct, listCompanions } from "@/lib/catalog";
import { categories, deliveryMethodsFor, HOME_COUNTRY, SHOP_NAME, SITE_URL } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

type ProductPageProps = PageProps<"/product/[slug]">;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Not found" };
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | ${SHOP_NAME}`,
      description: product.summary,
      images: product.images.slice(0, 1).map(({ src, width, height, alt }) => ({ url: src, width, height, alt })),
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const companions = await listCompanions(product);
  const category = categories.find((option) => option.id === product.category);
  const [standard] = deliveryMethodsFor(HOME_COUNTRY);
  const inStock = product.variants.some((variant) => variant.stock > 0);

  const listing = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    image: product.images.map((image) => new URL(image.src, SITE_URL).href),
    material: product.material,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability: `https://schema.org/${inStock ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listing).replace(/</g, "\\u003c") }}
      />

      <div className="flex flex-col gap-x-12 gap-y-8 px-gutter pt-4 lg:flex-row lg:pt-6 xl:gap-x-20">
        <div className="lg:sticky lg:top-22 lg:w-[56%] lg:max-w-[calc((100svh-10.5rem)*0.8+4.75rem)] lg:shrink-0 lg:self-start">
          <Gallery slug={product.slug} images={product.images} />
        </div>

        <div className="min-w-0 flex-1 lg:max-w-2xl lg:pt-2">
          <Link href={`/shop/${product.category}`} className="link inline-block py-1">
            {category?.label}
          </Link>

          <h1 className="mt-2 text-[clamp(2.5rem,4.6vw,4.25rem)] text-terracotta-600">{product.name}</h1>
          <p className="mt-3 text-muted">{product.material}</p>
          <p className="mt-5 mb-6 text-xl leading-snug">{product.summary}</p>

          <BuyBox
            product={{
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              optionName: product.optionName,
              image: product.images[0]?.src ?? "",
            }}
            variants={product.variants}
          />

          <p>
            Free US delivery in {standard.minDays} to {standard.maxDays} business days
          </p>

          <section className="mt-10" aria-labelledby="about">
            <h2 id="about" className="text-2xl">
              About this piece
            </h2>
            <p className="mt-3">{product.description}</p>
          </section>

          <section className="mt-9" aria-labelledby="specs">
            <h2 id="specs" className="text-2xl">
              Details
            </h2>
            <dl className="mt-3 space-y-2">
              {product.specs.map((spec) => (
                <div key={spec.label} className="grid grid-cols-[9rem_1fr] gap-4">
                  <dt className="text-muted">{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {companions.length > 0 ? (
        <section className="px-gutter pt-20 pb-20 md:pt-28 md:pb-28" aria-labelledby="companions">
          <h2 id="companions" className="text-[clamp(1.875rem,3.4vw,3rem)]">
            {product.category === "watches" ? "Other watches" : "Goes well with"}
          </h2>
          <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-5 lg:grid-cols-4">
            {companions.map((companion) => (
              <li key={companion.id}>
                <ProductCard product={companion} sizes="(min-width: 1024px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
