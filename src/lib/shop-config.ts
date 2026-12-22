/**
 * Everything the owner is likely to change lives here: the name, delivery
 * prices, and the vocabulary used to sort and filter the catalogue.
 */
export const SHOP_NAME = "BigSteph Gems";
export const SHOP_LINE = "Fine jewelry and wristwatches";
export const HOME_COUNTRY = "US";
/** Vercel fills in the live address by itself. Elsewhere, set NEXT_PUBLIC_SITE_URL. */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

/** The one card number the checkout accepts until a payment provider is connected. */
export const TEST_CARD = "4242 4242 4242 4242";

export const categories = [
  { id: "rings", label: "Rings" },
  { id: "necklaces", label: "Necklaces" },
  { id: "earrings", label: "Earrings" },
  { id: "bracelets", label: "Bracelets" },
  { id: "watches", label: "Watches" },
] as const;
export type CategoryId = (typeof categories)[number]["id"];

export const metals = [
  { id: "yellow-gold", label: "Yellow gold" },
  { id: "white-gold", label: "White gold" },
  { id: "rose-gold", label: "Rose gold" },
  { id: "steel", label: "Steel" },
  { id: "gold-plated-steel", label: "Gold-plated steel" },
] as const;
export type MetalId = (typeof metals)[number]["id"];

export const stones = [
  { id: "diamond", label: "Diamond" },
  { id: "emerald", label: "Emerald" },
  { id: "sapphire", label: "Sapphire" },
  { id: "ruby", label: "Ruby" },
  { id: "tourmaline", label: "Tourmaline" },
  { id: "pearl", label: "Pearl" },
  { id: "moonstone", label: "Moonstone" },
] as const;
export type StoneId = (typeof stones)[number]["id"];

export const priceBands = [
  { id: "under-500", label: "Under $500", min: 0, max: 500_00 },
  { id: "500-1000", label: "$500 to $1,000", min: 500_00, max: 1000_00 },
  { id: "1000-2500", label: "$1,000 to $2,500", min: 1000_00, max: 2500_00 },
  { id: "over-2500", label: "Over $2,500", min: 2500_00, max: null },
] as const;
export type PriceBandId = (typeof priceBands)[number]["id"];

export const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "name", label: "Name, A to Z" },
] as const;
export type SortId = (typeof sortOptions)[number]["id"];

/** The pages under /shop. `null` categories means the whole catalogue. */
export const sections = [
  { id: "all", href: "/shop", label: "Everything", categories: null },
  {
    id: "jewelry",
    href: "/shop/jewelry",
    label: "Jewelry",
    categories: ["rings", "necklaces", "earrings", "bracelets"],
  },
  ...categories.map((category) => ({
    id: category.id,
    href: `/shop/${category.id}`,
    label: category.label,
    categories: [category.id],
  })),
] as const satisfies ReadonlyArray<{
  id: string;
  href: string;
  label: string;
  categories: readonly CategoryId[] | null;
}>;
export type Section = (typeof sections)[number];

/** Finds a section by its address. "Everything" lives at /shop itself, not /shop/all. */
export function findSection(slug: string): Section | undefined {
  return sections.find((section) => section.href === `/shop/${slug}`);
}

export const deliveryMethods = [
  { id: "us-standard", zone: "home", label: "Standard", costCents: 0, minDays: 3, maxDays: 5 },
  { id: "us-express", zone: "home", label: "Express", costCents: 25_00, minDays: 1, maxDays: 2 },
  { id: "world-standard", zone: "abroad", label: "International", costCents: 45_00, minDays: 6, maxDays: 10 },
  { id: "world-express", zone: "abroad", label: "International express", costCents: 80_00, minDays: 3, maxDays: 5 },
] as const;
export type DeliveryMethod = (typeof deliveryMethods)[number];
export type DeliveryMethodId = DeliveryMethod["id"];

export function deliveryMethodsFor(countryCode: string) {
  const zone = countryCode === HOME_COUNTRY ? "home" : "abroad";
  return deliveryMethods.filter((method) => method.zone === zone);
}

export function findDeliveryMethod(id: string) {
  return deliveryMethods.find((method) => method.id === id);
}
