"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { sections, sortOptions } from "@/lib/shop-config";
import { readFilters, shopHref, type ShopFilters } from "@/lib/shop-params";

type Option = { id: string; label: string };

type FilterBarProps = {
  path: string;
  filters: ShopFilters;
  metals: Option[];
  stones: Option[];
  prices: Option[];
};

const categoryOptions = sections.filter((section) => section.id !== "all");

export function FilterBar({ path, filters, metals, stones, prices }: FilterBarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const isFiltered = Boolean(filters.metal || filters.stone || filters.price || filters.q);

  function go(href: string) {
    startTransition(() => router.replace(href, { scroll: false }));
  }

  function change(key: keyof ShopFilters, value: string) {
    go(shopHref(path, readFilters({ ...filters, [key]: value })));
  }

  return (
    <div data-pending={pending || undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen(!open)}
        className="btn cut-2 w-full bg-white lg:hidden"
      >
        {open ? "Hide filters" : "Filter and sort"}
      </button>
      <div
        id="filters"
        className={`${open ? "grid" : "hidden"} mt-2 grid-cols-2 gap-2 lg:mt-0 lg:grid lg:grid-cols-5 lg:gap-3`}
      >
        <Select
          label="Category"
          className="max-lg:col-span-2"
          value={categoryOptions.find((section) => section.href === path)?.id}
          any="All pieces"
          options={categoryOptions}
          onChange={(value) => {
            const next = sections.find((section) => section.id === (value || "all"));
            if (next) go(shopHref(next.href, filters));
          }}
        />
        <Select label="Metal" value={filters.metal} any="Any metal" options={metals} onChange={(value) => change("metal", value)} />
        <Select label="Stone" value={filters.stone} any="Any stone" options={stones} onChange={(value) => change("stone", value)} />
        <Select label="Price" value={filters.price} any="Any price" options={prices} onChange={(value) => change("price", value)} />
        <Select label="Sort by" value={filters.sort ?? "featured"} options={sortOptions} onChange={(value) => change("sort", value)} />
      </div>
      {isFiltered ? (
        <Link href={path} scroll={false} className="link mt-3 inline-block py-2">
          Clear filters
        </Link>
      ) : null}
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string | undefined;
  /** The "no filter" choice. Leave it out when something is always chosen. */
  any?: string;
  className?: string;
  options: readonly Option[];
  onChange: (value: string) => void;
};

function Select({ label, value, any, className = "", options, onChange }: SelectProps) {
  return (
    // Keyed by value: the choice shows at once, then follows the address bar.
    <select
      key={value ?? ""}
      aria-label={label}
      defaultValue={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      className={`field cut-2 ${value && any ? "is-set" : ""} ${className}`}
    >
      {any ? <option value="">{any}</option> : null}
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
