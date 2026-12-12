// lib/admin/stats.ts (NEW)
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type DashboardStats = {
  products: { total: number; active: number };
  categories: number;
  visitors: { total: number; new7d: number; returning: number };
  orderClicks: { total: number; last7d: number; value7d: number };
  recent: {
    id: string;
    createdAt: string;
    total: number;
    channel: string | null;
    itemCount: number;
  }[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Numeric columns can arrive as numbers or strings.
function toNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function countItems(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  let sum = 0;
  for (const entry of items) {
    if (!isRecord(entry)) continue;
    const qty = Number(entry.qty);
    if (Number.isFinite(qty) && qty > 0) sum += qty;
  }
  return sum;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const fail = (detail: string): Error => {
    console.error("[admin-stats]", detail);
    return new Error("Could not load the dashboard.");
  };

  try {
    const supabase = createAdminClient();
    const cutoff = new Date(Date.now() - 7 * DAY_MS).toISOString();
    const head = { count: "exact", head: true } as const;

    const [
      productsAll,
      productsActive,
      categories,
      visitorsAll,
      visitorsNew,
      visitorsReturning,
      clicksAll,
      clicksWeek,
      clicksValue,
      clicksRecent,
    ] = await Promise.all([
      supabase.from("products").select("id", head),
      supabase.from("products").select("id", head).eq("is_active", true),
      supabase.from("categories").select("id", head),
      supabase.from("visitors").select("id", head),
      supabase.from("visitors").select("id", head).gte("first_seen", cutoff),
      supabase.from("visitors").select("id", head).gt("visit_count", 1),
      supabase.from("order_clicks").select("id", head),
      supabase.from("order_clicks").select("id", head).gte("created_at", cutoff),
      supabase.from("order_clicks").select("total").gte("created_at", cutoff).limit(5000),
      supabase
        .from("order_clicks")
        .select("id, created_at, total, channel, items")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const firstError = [
      productsAll.error,
      productsActive.error,
      categories.error,
      visitorsAll.error,
      visitorsNew.error,
      visitorsReturning.error,
      clicksAll.error,
      clicksWeek.error,
      clicksValue.error,
      clicksRecent.error,
    ].find((e) => e !== null);
    if (firstError) throw fail(firstError.message);

    // Sum in cents to avoid floating-point drift.
    const valueRows: unknown[] = clicksValue.data ?? [];
    let cents = 0;
    for (const row of valueRows) {
      if (isRecord(row)) cents += Math.round(toNumber(row.total) * 100);
    }

    const recentRows: unknown[] = clicksRecent.data ?? [];
    const recent: DashboardStats["recent"] = [];
    for (const row of recentRows) {
      if (!isRecord(row)) continue;
      recent.push({
        id: String(row.id ?? ""),
        createdAt: String(row.created_at ?? ""),
        total: toNumber(row.total),
        channel: typeof row.channel === "string" ? row.channel : null,
        itemCount: countItems(row.items),
      });
    }

    return {
      products: { total: productsAll.count ?? 0, active: productsActive.count ?? 0 },
      categories: categories.count ?? 0,
      visitors: {
        total: visitorsAll.count ?? 0,
        new7d: visitorsNew.count ?? 0,
        returning: visitorsReturning.count ?? 0,
      },
      orderClicks: {
        total: clicksAll.count ?? 0,
        last7d: clicksWeek.count ?? 0,
        value7d: cents / 100,
      },
      recent,
    };
  } catch (err) {
    if (err instanceof Error && err.message === "Could not load the dashboard.") {
      throw err;
    }
    throw fail(err instanceof Error ? err.message : "unknown error");
  }
}