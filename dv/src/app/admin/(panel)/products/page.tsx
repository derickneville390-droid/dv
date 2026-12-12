// app/admin/(panel)/products/page.tsx (NEW)
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { z } from "zod";
import { Pagination } from "@/components/admin/pagination";
import { ProductFilters } from "@/components/admin/product-filters";
import { ProductRow } from "@/components/admin/product-row";
import { getAdminCategories, getAdminProducts } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Products" };

const PAGE_SIZE = 20;

const primaryLink =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-4 font-heading font-semibold text-vault hover:bg-gold-dark";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function ProductsSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-12 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function ProductsContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;

  const q = first(sp.q).trim().slice(0, 100);
  const categoryRaw = first(sp.category);
  const categoryId =
    categoryRaw === "none" || z.uuid().safeParse(categoryRaw).success ? categoryRaw : "";
  const pageRaw = Number.parseInt(first(sp.page), 10);
  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;

  const [{ items, total }, categories] = await Promise.all([
    getAdminProducts({
      q: q === "" ? undefined : q,
      categoryId: categoryId === "" ? undefined : categoryId,
      page,
      pageSize: PAGE_SIZE,
    }),
    getAdminCategories(),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filterParams: Record<string, string> = { q, category: categoryId };

  // A stale link to a page that no longer exists goes back to page 1.
  if (page > pageCount) {
    const query = new URLSearchParams();
    if (q !== "") query.set("q", q);
    if (categoryId !== "") query.set("category", categoryId);
    const qs = query.toString();
    redirect(qs ? `/admin/products?${qs}` : "/admin/products");
  }

  return (
    <div className="space-y-4">
      <ProductFilters
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        q={q}
        categoryId={categoryId}
      />

      <p className="text-sm text-muted">
        {total} {total === 1 ? "product" : "products"}
      </p>

      {items.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-line bg-panel p-6 text-center">
          <p className="text-ink">No products found.</p>
          <Link href="/admin/products/new" className={primaryLink}>
            <Plus aria-hidden="true" className="size-5" />
            Add product
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((product) => (
            <li key={product.id}>
              <ProductRow product={product} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        basePath="/admin/products"
        params={filterParams}
      />
    </div>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold text-ink">Products</h1>
        <Link href="/admin/products/new" className={primaryLink}>
          <Plus aria-hidden="true" className="size-5" />
          Add product
        </Link>
      </div>
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}