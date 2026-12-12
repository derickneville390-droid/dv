// components/admin/product-filters.tsx (NEW)
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { SelectInput, TextInput } from "@/components/admin/fields";

type ProductFiltersProps = {
  categories: { id: string; name: string }[];
  q: string;
  categoryId: string;
};

export function ProductFilters({ categories, q, categoryId }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(q);
  const [category, setCategory] = useState(categoryId);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearPending() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  // Do not fire a navigation after the page is gone.
  useEffect(() => clearPending, []);

  // "page" is never copied, so any new filter starts again on page 1.
  function navigate(nextQ: string, nextCategory: string) {
    const params = new URLSearchParams();
    const trimmed = nextQ.trim();
    if (trimmed !== "") params.set("q", trimmed);
    if (nextCategory !== "") params.set("category", nextCategory);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setSearch(value);
    clearPending();
    timerRef.current = setTimeout(() => navigate(value, category), 300);
  }

  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    clearPending();
    setCategory(value);
    navigate(search, value);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
        />
        <TextInput
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={search}
          onChange={handleSearchChange}
          className="min-h-12 w-full rounded-xl border border-line bg-panel-2 pr-3 pl-11 text-base text-ink placeholder:text-muted focus:border-gold focus:outline-none"
        />
      </div>
      <SelectInput
        aria-label="Filter by category"
        value={category}
        onChange={handleCategoryChange}
        className="min-h-12 w-full rounded-xl border border-line bg-panel-2 px-3 text-base text-ink focus:border-gold focus:outline-none sm:w-60"
      >
        <option value="">All categories</option>
        <option value="none">No category</option>
        {categories.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </SelectInput>
    </div>
  );
}