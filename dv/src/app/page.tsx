// app/page.tsx (MODIFY)
import { Suspense } from "react";
import type { Metadata } from "next";
import { CartProvider } from "@/components/cart/cart-provider";
import { Storefront } from "@/components/store/storefront";
import { getStorefrontData } from "@/lib/data/store";

// Always show the admin's latest changes.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Shop smart. Live better. Pick your items and finish your order on Telegram or WhatsApp.",
};

function Skeleton() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 pt-4 sm:px-6">
      <div className="h-14 animate-pulse rounded-2xl bg-panel" />
      <div className="mt-4 h-12 animate-pulse rounded-2xl bg-panel" />
      <div className="mt-4 h-32 animate-pulse rounded-2xl bg-panel" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-56 animate-pulse rounded-2xl bg-panel" />
        <div className="h-56 animate-pulse rounded-2xl bg-panel" />
        <div className="h-56 animate-pulse rounded-2xl bg-panel" />
        <div className="h-56 animate-pulse rounded-2xl bg-panel" />
      </div>
    </div>
  );
}

async function StorefrontLoader() {
  const data = await getStorefrontData();
  return (
    <CartProvider>
      <Storefront data={data} />
    </CartProvider>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <StorefrontLoader />
    </Suspense>
  );
}
