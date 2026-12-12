// app/admin/(panel)/products/new/page.tsx (NEW)
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Add product" };

function FormSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function NewProductContent() {
  const categories = await getAdminCategories();
  return <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />;
}

export default function NewProductPage() {
  return (
    <div className="space-y-4">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-gold"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
        Back to products
      </Link>
      <h1 className="font-heading text-2xl font-bold text-ink">Add product</h1>
      <Suspense fallback={<FormSkeleton />}>
        <NewProductContent />
      </Suspense>
    </div>
  );
}