import Link from "next/link";
import { categories, SHOP_LINE, SHOP_NAME } from "@/lib/shop-config";

const helpLinks = [
  { href: "/help#ring-size", label: "Find your ring size" },
  { href: "/help#delivery", label: "Delivery" },
  { href: "/help#find-order", label: "Find an order" },
];

export function SiteFooter() {
  return (
    <footer className="on-color bg-terracotta-600 text-sand-50">
      <div className="grid grid-cols-2 gap-x-8 gap-y-12 px-gutter py-14 lg:grid-cols-[2fr_1fr_1fr] lg:py-20">
        <div className="col-span-2 lg:col-span-1">
          <p className="sharp text-4xl">{SHOP_NAME}</p>
          <p className="mt-2">{SHOP_LINE}</p>
        </div>
        <FooterLinks
          title="Shop"
          links={categories.map((category) => ({ href: `/shop/${category.id}`, label: category.label }))}
        />
        <FooterLinks title="Help" links={helpLinks} />
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={`${title} links`}>
      <h2 className="text-xl">{title}</h2>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-block py-1.5 transition-opacity hover:opacity-75">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
