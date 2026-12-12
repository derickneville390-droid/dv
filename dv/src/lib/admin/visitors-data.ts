// lib/admin/visitors-data.ts (NEW)
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdminVisitor = {
  id: string;
  visitorId: string;
  firstSeen: string;
  lastSeen: string;
  visitCount: number;
  device: "mobile" | "desktop" | null;
  referrer: string | null;
};

export type VisitorSummary = {
  total: number;
  mobile: number;
  desktop: number;
  returning: number;
};

export type AdminOrderClick = {
  id: string;
  visitorId: string | null;
  items: { name: string; price: number; qty: number }[];
  total: number;
  channel: "telegram" | "whatsapp" | null;
  createdAt: string;
};

type VisitorRow = {
  id: string;
  visitor_id: string;
  first_seen: string;
  last_seen: string;
  visit_count: number | string | null;
  device: string | null;
  referrer: string | null;
};

type OrderClickRow = {
  id: string;
  visitor_id: string | null;
  items: unknown;
  total: number | string | null;
  channel: string | null;
  created_at: string;
};

const LOAD_ERROR = "Could not load the data.";

function toRows<T>(data: unknown): T[] {
  return Array.isArray(data) ? (data as T[]) : [];
}

// Numbers can arrive as numbers or numeric strings.
function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function mapVisitor(row: VisitorRow): AdminVisitor {
  return {
    id: row.id,
    visitorId: row.visitor_id,
    firstSeen: row.first_seen,
    lastSeen: row.last_seen,
    visitCount: toNumber(row.visit_count) ?? 0,
    device:
      row.device === "mobile" || row.device === "desktop" ? row.device : null,
    referrer: row.referrer,
  };
}

// Keep only well-formed line items so a bad row cannot break the page.
function parseItems(raw: unknown): AdminOrderClick["items"] {
  if (!Array.isArray(raw)) return [];
  const items: AdminOrderClick["items"] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const record = entry as Record<string, unknown>;
    const price = toNumber(record.price);
    const qty = toNumber(record.qty);
    if (typeof record.name !== "string" || price === null || qty === null) {
      continue;
    }
    items.push({ name: record.name, price, qty });
  }
  return items;
}

function mapOrderClick(row: OrderClickRow): AdminOrderClick {
  return {
    id: row.id,
    visitorId: row.visitor_id,
    items: parseItems(row.items),
    total: toNumber(row.total) ?? 0,
    channel:
      row.channel === "telegram" || row.channel === "whatsapp"
        ? row.channel
        : null,
    createdAt: row.created_at,
  };
}

export async function getVisitors(opts: {
  page: number;
  pageSize: number;
  device?: "mobile" | "desktop";
}): Promise<{
  items: AdminVisitor[];
  total: number;
  summary: VisitorSummary;
}> {
  const db = createAdminClient();
  const from = (opts.page - 1) * opts.pageSize;
  const to = from + opts.pageSize - 1;

  // Count queries only: head: true means no rows are downloaded.
  const [all, mobile, desktop, returning] = await Promise.all([
    db.from("visitors").select("id", { count: "exact", head: true }),
    db
      .from("visitors")
      .select("id", { count: "exact", head: true })
      .eq("device", "mobile"),
    db
      .from("visitors")
      .select("id", { count: "exact", head: true })
      .eq("device", "desktop"),
    db
      .from("visitors")
      .select("id", { count: "exact", head: true })
      .gt("visit_count", 1),
  ]);

  const countError =
    all.error ?? mobile.error ?? desktop.error ?? returning.error;
  if (countError) {
    console.error("[admin-visitors] count failed", countError);
    throw new Error(LOAD_ERROR);
  }

  const summary: VisitorSummary = {
    total: all.count ?? 0,
    mobile: mobile.count ?? 0,
    desktop: desktop.count ?? 0,
    returning: returning.count ?? 0,
  };

  const total = opts.device ? summary[opts.device] : summary.total;

  // Asking for a range past the end makes the database return an error,
  // so we skip the list query when the page is out of range.
  if (from >= total) return { items: [], total, summary };

  const base = db
    .from("visitors")
    .select("id, visitor_id, first_seen, last_seen, visit_count, device, referrer");
  const filtered = opts.device ? base.eq("device", opts.device) : base;

  const { data, error } = await filtered
    .order("last_seen", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("[admin-visitors] list failed", error);
    throw new Error(LOAD_ERROR);
  }

  return {
    items: toRows<VisitorRow>(data).map(mapVisitor),
    total,
    summary,
  };
}

export async function getOrderClicks(opts: {
  page: number;
  pageSize: number;
}): Promise<{ items: AdminOrderClick[]; total: number }> {
  const db = createAdminClient();
  const from = (opts.page - 1) * opts.pageSize;
  const to = from + opts.pageSize - 1;

  const countResult = await db
    .from("order_clicks")
    .select("id", { count: "exact", head: true });

  if (countResult.error) {
    console.error("[admin-visitors] order count failed", countResult.error);
    throw new Error(LOAD_ERROR);
  }

  const total = countResult.count ?? 0;
  if (from >= total) return { items: [], total };

  const { data, error } = await db
    .from("order_clicks")
    .select("id, visitor_id, items, total, channel, created_at")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("[admin-visitors] order list failed", error);
    throw new Error(LOAD_ERROR);
  }

  return { items: toRows<OrderClickRow>(data).map(mapOrderClick), total };
}