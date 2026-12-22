import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { SetupNotice } from "@/components/setup-notice";
import { ShopWindow } from "@/components/shop-window";
import { hasDatabase } from "@/db";
import { listProducts } from "@/lib/catalog";
import { SHOP_NAME, stones } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

/** The two pieces on display out front. Change a slug to change the window. */
const WINDOW = { jewelry: "three-stone-sapphire-ring", watches: "terracotta-dress-watch" };

export default async function HomePage() {
  if (!hasDatabase) return <SetupNotice />;

  const [everything, picks] = await Promise.all([
    listProducts(),
    listProducts({ picksOnly: true, limit: 9 }),
  ]);

  const jewelryOnShow = everything.find((product) => product.slug === WINDOW.jewelry) ?? everything[0];
  const watchOnShow = everything.find((product) => product.slug === WINDOW.watches) ?? everything[1];

  // Each stone is shown by a close-up of a piece that carries its name, if there is one.
  const stoneTiles = stones.flatMap((stone) => {
    const pieces = everything.filter((product) => product.stone === stone.id);
    const piece = pieces.find((product) => product.name.includes(stone.label)) ?? pieces[0];
    const photo = piece?.images[1] ?? piece?.images[0];
    return photo ? [{ ...stone, photo: photo.src }] : [];
  });

  return (
    <>
      <section className="flex flex-col px-gutter pb-gutter lg:min-h-[calc(100svh-4rem)]">
        <div className="sign-box pt-3 pb-[max(1.25rem,3.3vw)] md:pt-1">
          <h1 className="sign text-terracotta-600">{SHOP_NAME}</h1>
        </div>
        <div className="grid flex-1 md:grid-cols-2 lg:max-h-[60rem]">
          {jewelryOnShow ? (
            <ShopWindow href="/shop/jewelry" title="Jewelry" product={jewelryOnShow} focus="50% 52%" />
          ) : null}
          {watchOnShow ? (
            <ShopWindow href="/shop/watches" title="Watches" product={watchOnShow} focus="50% 45%" shift />
          ) : null}
        </div>
      </section>

      {picks.length > 0 ? (
        <section className="px-gutter pt-12 pb-20 md:pt-20 md:pb-28" aria-labelledby="picks">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="picks" className="text-[clamp(2rem,4vw,3.5rem)]">
              Steph&rsquo;s picks
            </h2>
            <Link href="/shop" className="link py-2">
              See everything
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-11 lg:grid-cols-4">
            {picks.map((product, index) => (
              <li key={product.id} className={index === 0 ? "col-span-2 lg:row-span-2" : ""}>
                <ProductCard
                  product={product}
                  large={index === 0}
                  sizes={
                    index === 0
                      ? "(min-width: 1024px) 50vw, 100vw"
                      : "(min-width: 1024px) 25vw, 50vw"
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        className="on-color bg-cobalt-600 px-gutter pt-14 pb-10 text-sand-50 md:pt-20 md:pb-14"
        aria-labelledby="stones"
      >
        <h2 id="stones" className="text-[clamp(2rem,4vw,3.5rem)]">
          Shop by stone
        </h2>
        <ul className="mt-7 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
          {stoneTiles.map((stone) => (
            <li key={stone.id} className="group/tile max-lg:first:col-span-2">
              <Link href={`/shop?stone=${stone.id}`} className="group block">
                <span className="relative block aspect-square overflow-hidden bg-cobalt-700 cut-4 max-lg:group-first/tile:aspect-2/1 lg:aspect-4/5">
                  <Image
                    src={stone.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 15vw, (min-width: 640px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-settle group-hover:scale-105"
                  />
                </span>
                <span className="block pt-3 pb-6 text-center font-medium">{stone.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
