// components/store/product-grid.tsx (NEW)
import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import type { Product } from "@/lib/types";

type ProductGridProps = {
  title: string;
  products: Product[];
  emptyText: string;
};

export function ProductGrid({ title, products, emptyText }: ProductGridProps) {
  return (
    <section className="mt-6">
      <h2 className="mb-3 font-heading text-lg font-bold text-ink">
        {title}{" "}
        <span className="text-sm font-normal text-muted">
          ({products.length})
        </span>
      </h2>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-panel px-6 py-12 text-center">
          <PackageSearch className="h-8 w-8 text-gold" aria-hidden="true" />
          <p className="text-sm text-muted">{emptyText}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}