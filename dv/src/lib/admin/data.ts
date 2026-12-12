// lib/admin/data.ts (NEW)
import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Category, Product } from "@/lib/types";

export type AdminCategory = Category & { productCount: number };

export type AdminProduct = Product & {
  isActive: boolean;
  categoryName: string | null;
  createdAt: string;
};

type AdminClient = ReturnType<typeof createAdminClient>;

type CategoryRow = {
  id: string;
  name: string;
  icon_url: string | null;
  sort_order: number | string;
  created_at: string;
};

type CategoryNameRow = { id: string; name: string };

type ProductCountRow = { id: string; category_id: string | null };

type ProductRow = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number | string;
  old_price: number | string | null;
  image_url: string | null;
  badge: string | null;
  rating: number | string | null;
  rating_count: number | string | null;
  is_trending: boolean | null;
  is_active: boolean | null;
  created_at: string;
};

const uuidSchema = z.uuid();

// One place to log and hide raw database errors from the admin.
function loadError(detail: unknown): Error {
  console.error("[admin-data]", detail);
  return new Error("Could not load the data.");
}

function toPositiveInt(value: number, fallback: number): number {
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
}

// Without this, a "%" or "_" typed by the admin would act as a wildcard.
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&");
}

function mapProduct(row: ProductRow, categoryNames: Map<string, string>): AdminProduct {
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    oldPrice: row.old_price === null ? null : Number(row.old_price),
    imageUrl: row.image_url,
    badge: row.badge,
    rating: Number(row.rating ?? 0),
    ratingCount: Number(row.rating_count ?? 0),
    isTrending: row.is_trending === true,
    isActive: row.is_active === true,
    categoryName: row.category_id ? (categoryNames.get(row.category_id) ?? null) : null,
    createdAt: row.created_at,
  };
}

async function getCategoryNames(supabase: AdminClient): Promise<Map<string, string>> {
  const { data, error } = await supabase.from("categories").select("id, name");
  if (error) throw loadError(error.message);

  const rows = (data ?? []) as CategoryNameRow[];
  return new Map(rows.map((row) => [row.id, row.name]));
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  try {
    const supabase = createAdminClient();

    const [categoriesResult, productsResult] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, icon_url, sort_order, created_at")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("products").select("id, category_id"),
    ]);

    if (categoriesResult.error) throw loadError(categoriesResult.error.message);
    if (productsResult.error) throw loadError(productsResult.error.message);

    // Counting in code avoids a second round trip per category.
    const counts = new Map<string, number>();
    for (const product of (productsResult.data ?? []) as ProductCountRow[]) {
      if (product.category_id) {
        counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
      }
    }

    return ((categoriesResult.data ?? []) as CategoryRow[]).map((row) => ({
      id: row.id,
      name: row.name,
      iconUrl: row.icon_url,
      sortOrder: Number(row.sort_order),
      productCount: counts.get(row.id) ?? 0,
    }));
  } catch (error) {
    if (error instanceof Error && error.message === "Could not load the data.") throw error;
    throw loadError(error);
  }
}

export async function getAdminProducts(opts: {
  q?: string;
  categoryId?: string;
  page: number;
  pageSize: number;
}): Promise<{ items: AdminProduct[]; total: number }> {
  try {
    const supabase = createAdminClient();
    const page = toPositiveInt(opts.page, 1);
    const pageSize = toPositiveInt(opts.pageSize, 20);
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase.from("products").select("*", { count: "exact" });

    const search = opts.q?.trim();
    if (search) {
      query = query.ilike("name", `%${escapeLike(search)}%`);
    }

    if (opts.categoryId === "none") {
      query = query.is("category_id", null);
    } else if (opts.categoryId && uuidSchema.safeParse(opts.categoryId).success) {
      query = query.eq("category_id", opts.categoryId);
    }

    const [productsResult, categoryNames] = await Promise.all([
      // The id tie-breaker keeps paging stable when created_at values match.
      query
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(from, to),
      getCategoryNames(supabase),
    ]);

    if (productsResult.error) {
      // Asking for a page past the end is not a real failure.
      if (productsResult.error.code === "PGRST103") {
        return { items: [], total: productsResult.count ?? 0 };
      }
      throw loadError(productsResult.error.message);
    }

    const items = ((productsResult.data ?? []) as ProductRow[]).map((row) =>
      mapProduct(row, categoryNames),
    );
    return { items, total: productsResult.count ?? items.length };
  } catch (error) {
    if (error instanceof Error && error.message === "Could not load the data.") throw error;
    throw loadError(error);
  }
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  if (!uuidSchema.safeParse(id).success) return null;

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw loadError(error.message);
    if (!data) return null;

    const row = data as ProductRow;
    const categoryNames = row.category_id
      ? await getCategoryNames(supabase)
      : new Map<string, string>();

    return mapProduct(row, categoryNames);
  } catch (error) {
    if (error instanceof Error && error.message === "Could not load the data.") throw error;
    throw loadError(error);
  }
}