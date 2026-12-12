// app/admin/(panel)/products/[id]/page.tsx (NEW)
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { z } from "zod";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories, getAdminProduct } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Edit product" };

function FormSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function EditProductContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // A broken id in the address would only cause a database error, so skip it.
  if (!z.uuid().safeParse(id).success) notFound();

  const [product, categories] = await Promise.all([getAdminProduct(id), getAdminCategories()]);
  if (!product) notFound();

  return (
    <ProductForm
      product={product}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="space-y-4">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-gold"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
        Back to products
      </Link>
      <h1 className="font-heading text-2xl font-bold text-ink">Edit product</h1>
      <Suspense fallback={<FormSkeleton />}>
        <EditProductContent params={params} />
      </Suspense>
    </div>
  );
}