import Link from "next/link";
import { FilterBar } from "@/components/filter-bar";
import { ProductCard } from "@/components/product-card";
import { SetupNotice } from "@/components/setup-notice";
import { hasDatabase } from "@/db";
import { listFilterRows, listProducts } from "@/lib/catalog";
import { plural } from "@/lib/format";
import { metals, priceBands, stones, type Section } from "@/lib/shop-config";
import type { ShopFilters } from "@/lib/shop-params";

type FilterRow = Awaited<ReturnType<typeof listFilterRows>>[number];

/** The product grid with its filters. Shared by /shop and every category page. */
export async function ShopView({ section, filters }: { section: Section; filters: ShopFilters }) {
  if (!hasDatabase) return <SetupNotice />;

  const [products, rows] = await Promise.all([
    listProducts({ ...filters, search: filters.q, categories: section.categories }),
    listFilterRows(section.categories, filters.q),
  ]);

  // Only offer choices that would find something alongside the other filters.
  const metalMatches = (row: FilterRow, id = filters.metal) => !id || row.metal === id;
  const stoneMatches = (row: FilterRow, id = filters.stone) => !id || row.stone === id;
  const priceMatches = (row: FilterRow, id = filters.price) => {
    const band = priceBands.find((option) => option.id === id);
    return !band || (row.priceCents >= band.min && (band.max === null || row.priceCents < band.max));
  };
  const metalOptions = metals.filter(
    ({ id }) =>
      id === filters.metal ||
      rows.some((row) => metalMatches(row, id) && stoneMatches(row) && priceMatches(row)),
  );
  const stoneOptions = stones.filter(
    ({ id }) =>
      id === filters.stone ||
      rows.some((row) => stoneMatches(row, id) && metalMatches(row) && priceMatches(row)),
  );
  const priceOptions = priceBands.filter(
    ({ id }) =>
      id === filters.price ||
      rows.some((row) => priceMatches(row, id) && metalMatches(row) && stoneMatches(row)),
  );

  return (
    <div className="group/shop px-gutter pt-6 pb-20 md:pt-10 md:pb-28">
      <h1 className="flush text-[clamp(3rem,9vw,8.5rem)] wrap-anywhere text-terracotta-600">
        {filters.q ? <>&ldquo;{filters.q}&rdquo;</> : section.label}
      </h1>
      <p className="sr-only" aria-live="polite">
        {plural(products.length, "piece")}
      </p>

      <div className="mt-6 md:mt-9">
        <FilterBar
          path={section.href}
          filters={filters}
          metals={metalOptions}
          stones={stoneOptions}
          prices={priceOptions}
        />
      </div>

      {products.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 transition-opacity duration-200 group-has-data-pending/shop:opacity-50 md:mt-8 md:grid-cols-3 md:gap-x-5 md:gap-y-11 xl:grid-cols-4">
          {products.map((product, index) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                eager={index < 4}
                sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-20">
          <h2 className="text-4xl">Nothing matches that</h2>
          <p className="mt-3 max-w-sm text-muted">
            {filters.q
              ? "Try a shorter search, such as a stone or a metal."
              : "Remove a filter and more will show up."}
          </p>
          <Link href={section.href} className="btn btn-cobalt cut-2 mt-7">
            Show all {section.id === "all" ? "pieces" : section.label.toLowerCase()}
          </Link>
        </div>
      )}
    </div>
  );
}
