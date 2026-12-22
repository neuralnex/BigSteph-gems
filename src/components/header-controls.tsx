"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { Modal } from "@/components/modal";
import { setCartDrawer, useCart } from "@/lib/cart-store";
import { plural } from "@/lib/format";
import { categories } from "@/lib/shop-config";

const word = "flex min-h-11 items-center px-2 transition-colors hover:text-cobalt-600";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="-ml-2 flex gap-2">
      {categories.map((category) => {
        const href = `/shop/${category.id}`;
        return (
          <li key={category.id}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`${word} aria-[current=page]:font-medium aria-[current=page]:text-cobalt-600`}
            >
              {category.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const helpLinks = [
  { href: "/help#ring-size", label: "Find your ring size" },
  { href: "/help#delivery", label: "Delivery" },
  { href: "/help#find-order", label: "Find an order" },
];

export function MenuButton() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button type="button" className={`${word} -ml-2`} onClick={() => setOpen(true)}>
        Menu
      </button>
      <Modal open={open} onClose={close} label="Menu" side="left">
        <div className="on-color flex min-h-full flex-col bg-terracotta-600 px-5 pb-8 text-sand-50">
          <div className="flex h-16 items-center">
            <button type="button" className="-ml-2 flex min-h-11 items-center px-2" onClick={close}>
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-1 flex-col justify-between gap-12">
            <ul>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/shop/${category.id}`} onClick={close} className="sharp block py-2 text-4xl">
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div>
              <SearchForm onSearch={close} />
              <ul className="mt-6">
                {helpLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} onClick={close} className="block py-2.5">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </Modal>
    </>
  );
}

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (open) input.current?.select();
  }, [open]);

  return (
    <>
      <button type="button" className={word} onClick={() => setOpen(true)}>
        Search
      </button>
      <Modal open={open} onClose={close} label="Search the shop" side="top">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-gutter py-8">
          <div className="flex-1">
            <SearchForm inputRef={input} onSearch={close} />
          </div>
          <button type="button" className={word} onClick={close}>
            Close
          </button>
        </div>
      </Modal>
    </>
  );
}

function SearchForm({
  inputRef,
  onSearch,
}: {
  inputRef?: RefObject<HTMLInputElement | null>;
  onSearch: () => void;
}) {
  const router = useRouter();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    if (!query) return;
    onSearch();
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  }

  return (
    <form role="search" onSubmit={search} className="flex gap-2">
      <input
        ref={inputRef}
        type="search"
        name="q"
        enterKeyHint="search"
        aria-label="Search the shop"
        placeholder="Try emerald"
        className="field cut-2 min-w-0 flex-1"
      />
      <button type="submit" className="btn btn-cobalt cut-2 max-sm:px-5">
        Search
      </button>
    </form>
  );
}

export function CartButton() {
  const { count } = useCart();
  return (
    <button type="button" className={`${word} -mr-2 gap-2`} onClick={() => setCartDrawer(true)}>
      Cart
      {count > 0 ? (
        <span aria-hidden="true" className="cut-1 min-w-6 bg-cobalt-600 px-1.5 text-center text-sm leading-6 font-medium text-white">
          {count}
        </span>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {count > 0 ? plural(count, "item") : "empty"}
      </span>
    </button>
  );
}
