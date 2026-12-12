// components/store/storefront.tsx (NEW)
"use client";

import { useMemo, useState } from "react";
import { BottomNav } from "@/components/store/bottom-nav";
import { CartSheet } from "@/components/store/cart-sheet";
import { CategoryRow } from "@/components/store/category-row";
import { ProductGrid } from "@/components/store/product-grid";
import { SearchBar } from "@/components/store/search-bar";
import { TopBar } from "@/components/store/top-bar";
import { VisitTracker } from "@/components/store/visit-tracker";
import type { StorefrontData } from "@/lib/types";

type StorefrontProps = {
  data: StorefrontData;
};

export function Storefront({ data }: StorefrontProps) {
  const { settings, categories, products } = data;

  const [query, setQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const { title, visible } = useMemo(() => {
    const trimmed = query.trim();
    const needle = trimmed.toLowerCase();

    // Default view: trending first, or the newest items if nothing is trending.
    if (needle === "" && activeCategoryId === null) {
      const trending = products.filter((product) => product.isTrending);
      if (trending.length > 0) {
        return { title: "Trending", visible: trending };
      }
      return { title: "Latest products", visible: products.slice(0, 8) };
    }

    const matches = products.filter((product) => {
      if (activeCategoryId !== null && product.categoryId !== activeCategoryId) {
        return false;
      }
      if (needle === "") return true;
      const name = product.name.toLowerCase();
      const description = (product.description ?? "").toLowerCase();
      return name.includes(needle) || description.includes(needle);
    });

    const activeCategory = categories.find(
      (category) => category.id === activeCategoryId,
    );
    const heading =
      needle !== ""
        ? `Results for "${trimmed}"`
        : (activeCategory?.name ?? "Products");

    return { title: heading, visible: matches };
  }, [products, categories, query, activeCategoryId]);

  const goHome = () => {
    setCartOpen(false);
    setQuery("");
    setActiveCategoryId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <TopBar
        storeName={settings.storeName}
        onCartClick={() => setCartOpen(true)}
      />

      <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 pt-4 pb-32 sm:px-6">
        <SearchBar value={query} onChange={setQuery} />
        <div className="mt-4">
          <CategoryRow
            categories={categories}
            activeId={activeCategoryId}
            onSelect={setActiveCategoryId}
          />
        </div>
        <ProductGrid
          title={title}
          products={visible}
          emptyText="No products found. Try another search or category."
        />
      </main>

      <BottomNav
        active={cartOpen ? "cart" : "home"}
        onHome={goHome}
        onCart={() => setCartOpen(true)}
      />

      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        settings={settings}
      />

      <VisitTracker />
    </>
  );
}