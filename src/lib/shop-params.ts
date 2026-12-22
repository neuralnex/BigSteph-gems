import {
  metals,
  priceBands,
  sortOptions,
  stones,
  type MetalId,
  type PriceBandId,
  type SortId,
  type StoneId,
} from "@/lib/shop-config";

export type ShopFilters = {
  metal?: MetalId;
  stone?: StoneId;
  price?: PriceBandId;
  sort?: SortId;
  q?: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads filters from the address bar, ignoring anything we do not recognize. */
export function readFilters(params: SearchParams): ShopFilters {
  const value = (key: string) => {
    const raw = params[key];
    return (Array.isArray(raw) ? raw[0] : raw)?.trim();
  };
  const pick = <Id extends string>(options: readonly { id: Id }[], key: string) =>
    options.find((option) => option.id === value(key))?.id;

  return {
    metal: pick(metals, "metal"),
    stone: pick(stones, "stone"),
    price: pick(priceBands, "price"),
    sort: pick(sortOptions, "sort"),
    q: value("q")?.slice(0, 80) || undefined,
  };
}

export function shopHref(path: string, filters: ShopFilters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.metal) params.set("metal", filters.metal);
  if (filters.stone) params.set("stone", filters.stone);
  if (filters.price) params.set("price", filters.price);
  if (filters.sort && filters.sort !== "featured") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
