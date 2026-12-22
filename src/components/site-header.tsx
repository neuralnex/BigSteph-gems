import Link from "next/link";
import { CartButton, MenuButton, NavLinks, SearchButton } from "@/components/header-controls";
import { SHOP_NAME } from "@/lib/shop-config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-sand-100">
      <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 px-gutter">
        <div>
          <div className="xl:hidden">
            <MenuButton />
          </div>
          <nav aria-label="Shop" className="hidden xl:block">
            <NavLinks />
          </nav>
        </div>
        <Link href="/" className="wordmark sharp text-xl whitespace-nowrap text-terracotta-700 sm:text-2xl sm:text-terracotta-600">
          {SHOP_NAME}
        </Link>
        <div className="flex items-center justify-end gap-2">
          {/* On phones, search lives in the menu. */}
          <div className="hidden sm:block">
            <SearchButton />
          </div>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
