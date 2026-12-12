import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryForm } from "@/components/admin/category-form";
import { CategoryRow } from "@/components/admin/category-row";
import { getAdminCategories } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Categories" };

function CategoriesSkeleton() {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Loading</span>
      <div className="h-20 animate-pulse rounded-2xl bg-panel" />
      <div className="h-20 animate-pulse rounded-2xl bg-panel" />
      <div className="h-20 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function CategoriesContent() {
  let categories: Awaited<ReturnType<typeof getAdminCategories>> | null = null;
  try {
    categories = await getAdminCategories();
  } catch (err) {
    console.error("[categories] page load failed", err);
  }

  if (!categories) {
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-danger">
        Could not load the categories. Please refresh the page.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-line bg-panel p-4">
        <h2 className="font-heading text-lg font-bold text-ink">Add a category</h2>
        <CategoryForm />
      </section>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-muted">
          No categories yet. Add your first one above.
        </div>
      ) : (
        <ul className="space-y-3">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryRow category={category} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Categories</h1>
        <p className="text-sm text-muted">
          Group your products. New categories go to the end of the list.
        </p>
      </div>
      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}