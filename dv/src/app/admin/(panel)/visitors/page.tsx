// app/admin/(panel)/visitors/page.tsx (NEW)
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Pagination } from "@/components/admin/pagination";
import { formatDateTime, referrerHost, shortId } from "@/lib/admin/format";
import { getVisitors } from "@/lib/admin/visitors-data";

export const metadata: Metadata = { title: "Visitors" };

const PAGE_SIZE = 25;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Device = "mobile" | "desktop";

const FILTERS: { label: string; device: Device | null }[] = [
  { label: "All", device: null },
  { label: "Mobile", device: "mobile" },
  { label: "Desktop", device: "desktop" },
];

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function parsePage(raw: string): number {
  const n = Number.parseInt(raw, 10);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function parseDevice(raw: string): Device | undefined {
  return raw === "mobile" || raw === "desktop" ? raw : undefined;
}

function VisitorsSkeleton() {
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

async function VisitorsContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const page = parsePage(firstValue(sp.page));
  const device = parseDevice(firstValue(sp.device));

  let data: Awaited<ReturnType<typeof getVisitors>> | null = null;
  try {
    data = await getVisitors({ page, pageSize: PAGE_SIZE, device });
  } catch (err) {
    console.error("[visitors] page load failed", err);
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-danger">
        Could not load the visitors. Please refresh the page.
      </div>
    );
  }

  const pageCount = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  if (page > pageCount) {
    redirect(device ? `/admin/visitors?device=${device}` : "/admin/visitors");
  }

  const { items, summary } = data;
  const cards = [
    { label: "Total", value: summary.total },
    { label: "Mobile", value: summary.mobile },
    { label: "Desktop", value: summary.desktop },
    { label: "Returning", value: summary.returning },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-line bg-panel p-4"
          >
            <p className="text-sm text-muted">{card.label}</p>
            <p className="font-heading text-2xl font-bold text-ink">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <nav aria-label="Filter by device" className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = (filter.device ?? undefined) === device;
          const href = filter.device
            ? `/admin/visitors?device=${filter.device}`
            : "/admin/visitors";
          return (
            <Link
              key={filter.label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold ${
                active
                  ? "bg-gold text-vault"
                  : "border border-line bg-panel text-muted"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-muted">
          No visitors yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((visitor) => (
            <li
              key={visitor.id}
              className="space-y-2 rounded-2xl border border-line bg-panel p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-sm text-ink">
                  {shortId(visitor.visitorId)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-3 py-1 text-xs font-semibold text-muted">
                  {visitor.device === "mobile" && (
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                  )}
                  {visitor.device === "desktop" && (
                    <Monitor className="h-4 w-4" aria-hidden="true" />
                  )}
                  {visitor.device === "mobile"
                    ? "Mobile"
                    : visitor.device === "desktop"
                      ? "Desktop"
                      : "Unknown"}
                </span>
              </div>
              <p className="text-sm font-semibold text-gold">
                {visitor.visitCount === 1
                  ? "1 visit"
                  : `${visitor.visitCount} visits`}
              </p>
              <div className="space-y-0.5 text-sm text-muted">
                <p>First seen {formatDateTime(visitor.firstSeen)}</p>
                <p>Last seen {formatDateTime(visitor.lastSeen)}</p>
                <p>From {referrerHost(visitor.referrer)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        basePath="/admin/visitors"
        params={device ? { device } : {}}
      />
    </div>
  );
}

export default function VisitorsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Visitors</h1>
        <p className="text-sm text-muted">Everyone who opened your store.</p>
      </div>
      <Suspense fallback={<VisitorsSkeleton />}>
        <VisitorsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}