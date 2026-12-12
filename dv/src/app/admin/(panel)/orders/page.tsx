// app/admin/(panel)/orders/page.tsx (NEW)
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Pagination } from "@/components/admin/pagination";
import { formatDateTime } from "@/lib/admin/format";
import { getOrderClicks } from "@/lib/admin/visitors-data";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Orders" };

const PAGE_SIZE = 20;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function parsePage(raw: string): number {
  const n = Number.parseInt(raw, 10);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function channelLabel(channel: "telegram" | "whatsapp" | null): string {
  if (channel === "telegram") return "Telegram";
  if (channel === "whatsapp") return "WhatsApp";
  return "Unknown";
}

// Work in whole cents so prices like 19.99 never pick up rounding noise.
function lineTotal(price: number, qty: number): number {
  return (Math.round(price * 100) * qty) / 100;
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Loading</span>
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function OrdersContent({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = parsePage(firstValue(sp.page));

  let data: Awaited<ReturnType<typeof getOrderClicks>> | null = null;
  try {
    data = await getOrderClicks({ page, pageSize: PAGE_SIZE });
  } catch (err) {
    console.error("[orders] page load failed", err);
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-danger">
        Could not load the orders. Please refresh the page.
      </div>
    );
  }

  const pageCount = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  if (page > pageCount) redirect("/admin/orders");

  if (data.items.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-muted">
        No orders yet. They show up here when someone taps Get Product.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ul className="space-y-3">
        {data.items.map((order) => (
          <li
            key={order.id}
            className="space-y-3 rounded-2xl border border-line bg-panel p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {formatDateTime(order.createdAt)}
              </p>
              <span className="rounded-full border border-line bg-panel-2 px-3 py-1 text-xs font-semibold text-muted">
                {channelLabel(order.channel)}
              </span>
            </div>

            <p className="font-heading text-xl font-bold text-gold">
              {formatPrice(order.total)}
            </p>

            {order.items.length > 0 && (
              <ul className="space-y-1.5 border-t border-line pt-3 text-sm">
                {order.items.map((item, index) => (
                  <li
                    key={`${order.id}-${index}`}
                    className="flex items-start justify-between gap-3"
                  >
                    <span className="text-ink">
                      {item.qty} x {item.name}
                    </span>
                    <span className="shrink-0 text-muted">
                      {formatPrice(lineTotal(item.price, item.qty))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      <Pagination
        page={page}
        pageCount={pageCount}
        basePath="/admin/orders"
        params={{}}
      />
    </div>
  );
}

export default function OrdersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Orders</h1>
        <p className="text-sm text-muted">
          Every time someone pressed Get Product. These are not confirmed
          sales.
        </p>
      </div>
      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}