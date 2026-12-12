// lib/store/actions.ts (NEW)
"use server";

import "server-only";
import { headers } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { cartTotal } from "@/lib/money";
import type { ContactMethod } from "@/lib/types";

const visitorIdSchema = z
  .string()
  .min(8)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/);

const visitSchema = z.object({
  visitorId: visitorIdSchema,
  device: z.enum(["mobile", "desktop"]),
  referrer: z.string().trim().max(300).or(z.string().transform((s) => s.trim().slice(0, 300))),
});

const orderSchema = z.object({
  visitorId: visitorIdSchema,
  channel: z.enum(["telegram", "whatsapp"]),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        qty: z.number().int().min(1).max(99),
      })
    )
    .min(1)
    .max(50),
});

// Analytics must never break the storefront, so errors are logged and swallowed.
export async function trackVisitAction(input: {
  visitorId: string;
  device: "mobile" | "desktop";
  referrer: string;
}): Promise<void> {
  try {
    const parsed = visitSchema.safeParse({
      ...input,
      referrer: typeof input.referrer === "string" ? input.referrer.trim().slice(0, 300) : "",
    });
    if (!parsed.success) return;

    const headerList = await headers();
    const userAgent = (headerList.get("user-agent") ?? "").slice(0, 300);

    const supabase = createAdminClient();
    const { error } = await supabase.rpc("track_visit", {
      p_visitor_id: parsed.data.visitorId,
      p_device: parsed.data.device,
      p_referrer: parsed.data.referrer === "" ? null : parsed.data.referrer,
      p_user_agent: userAgent === "" ? null : userAgent,
    });
    if (error) console.error("[visit] rpc failed:", error.message);
  } catch (err) {
    console.error("[visit] unexpected error:", err instanceof Error ? err.message : "unknown");
  }
}

export async function logOrderClickAction(input: {
  visitorId: string;
  channel: ContactMethod;
  items: { productId: string; qty: number }[];
}): Promise<void> {
  try {
    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) return;

    // Merge duplicate product ids so each one is looked up once.
    const merged = new Map<string, number>();
    for (const item of parsed.data.items) {
      merged.set(item.productId, Math.min(99, (merged.get(item.productId) ?? 0) + item.qty));
    }
    const ids = Array.from(merged.keys());

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, price")
      .in("id", ids)
      .eq("is_active", true);

    if (error) {
      console.error("[order] product lookup failed:", error.message);
      return;
    }

    // Prices come from the database only, never from the browser.
    const snapshot: { name: string; price: number; qty: number }[] = [];
    for (const row of data ?? []) {
      const qty = merged.get(String(row.id));
      const price = Number(row.price);
      if (qty === undefined || !Number.isFinite(price)) continue;
      snapshot.push({ name: String(row.name), price, qty });
    }
    if (snapshot.length === 0) return;

    const total = cartTotal(snapshot);
    const { error: rpcError } = await supabase.rpc("log_order_click", {
      p_visitor_id: parsed.data.visitorId,
      p_items: snapshot,
      p_total: total,
      p_channel: parsed.data.channel,
    });
    if (rpcError) console.error("[order] rpc failed:", rpcError.message);
  } catch (err) {
    console.error("[order] unexpected error:", err instanceof Error ? err.message : "unknown");
  }
}