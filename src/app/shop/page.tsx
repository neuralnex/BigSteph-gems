import type { Metadata } from "next";
import { ShopView } from "@/components/shop-view";
import { sections } from "@/lib/shop-config";
import { readFilters } from "@/lib/shop-params";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const { q } = readFilters(await searchParams);
  return { title: q ? `Results for ${q}` : "Shop everything", alternates: { canonical: "/shop" } };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <ShopView section={sections[0]} filters={readFilters(await searchParams)} />;
}
