import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopView } from "@/components/shop-view";
import { findSection } from "@/lib/shop-config";
import { readFilters } from "@/lib/shop-params";

export const dynamic = "force-dynamic";

type SectionPageProps = PageProps<"/shop/[section]">;

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const section = findSection((await params).section);
  return section ? { title: section.label, alternates: { canonical: section.href } } : {};
}

export default async function SectionPage({ params, searchParams }: SectionPageProps) {
  const section = findSection((await params).section);
  if (!section) notFound();
  return <ShopView section={section} filters={readFilters(await searchParams)} />;
}
