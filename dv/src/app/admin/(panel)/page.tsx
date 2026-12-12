import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatDateTime } from "@/lib/admin/format";
import { getDashboardStats } from "@/lib/admin/stats";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Dashboard" };

function channelLabel(channel: string | null): string {
  if (channel === "telegram") return "Telegram";
  if (channel === "whatsapp") return "WhatsApp";
  return "Unknown";
}

function DashboardSkeleton() {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Loading</span>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="h-24 animate-pulse rounded-2xl bg-panel" />
        ))}
      </div>
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function DashboardContent() {
  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null;
  try {
    stats = await getDashboardStats();
  } catch (err) {
    console.error("[dashboard] load failed", err);
  }

  if (!stats) {
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-danger">
        Could not load the dashboard. Please refresh the page.
      </div>
    );
  }

  const cards = [
    {
      label: "Products",
      value: String(stats.products.total),
      sub: `${stats.products.active} visible in store`,
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: String(stats.categories),
      sub: "In the store menu",
      href: "/admin/categories",
    },
    {
      label: "Visitors",
      value: String(stats.visitors.total),
      sub: `${stats.visitors.new7d} new this week, ${stats.visitors.returning} returning`,
      href: "/admin/visitors",
    },
    {
      label: "Orders (last 7 days)",
      value: String(stats.orderClicks.last7d),
      sub: `${formatPrice(stats.orderClicks.value7d)} total, ${stats.orderClicks.total} all time`,
      href: "/admin/orders",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="space-y-1 rounded-2xl border border-line bg-panel p-4 hover:border-gold"
          >
            <p className="text-sm text-muted">{card.label}</p>
            <p className="font-heading text-2xl font-bold text-ink">{card.value}</p>
            <p className="text-xs text-muted">{card.sub}</p>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-ink">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-gold hover:underline">
            See all
          </Link>
        </div>

        {stats.recent.length === 0 ? (
          <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-muted">
            No orders yet. They show up here when someone taps Get Product.
          </div>
        ) : (
          <ul className="space-y-3">
            {stats.recent.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4"
              >
                <div className="min-w-0">
                  <p className="font-heading font-bold text-gold">
                    {formatPrice(order.total)}
                  </p>
                  <p className="text-sm text-muted">
                    {order.itemCount} {order.itemCount === 1 ? "item" : "items"} ·{" "}
                    {channelLabel(order.channel)}
                  </p>
                </div>
                <p className="shrink-0 text-sm text-muted">
                  {formatDateTime(order.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Dashboard</h1>
        <p className="text-sm text-muted">How your store is doing.</p>
      </div>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}