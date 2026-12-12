// lib/data/store.ts (NEW)
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Category,
  ContactMethod,
  Product,
  StorefrontData,
  StoreSettings,
} from "@/lib/types";

type SettingsRow = {
  store_name: string | null;
  logo_url: string | null;
  contact_method: string | null;
  telegram_link: string | null;
  whatsapp_link: string | null;
};

type CategoryRow = {
  id: string;
  name: string;
  icon_url: string | null;
  sort_order: number | string | null;
};

type ProductRow = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number | string | null;
  old_price: number | string | null;
  image_url: string | null;
  badge: string | null;
  rating: number | string | null;
  rating_count: number | string | null;
  is_trending: boolean | null;
};

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Dark Vault",
  logoUrl: null,
  contactMethod: "telegram",
  telegramLink: "https://t.me/darkvault",
  whatsappLink: null,
};

const LOAD_ERROR = "Could not load the store.";

// PostgREST may return numeric columns as strings, so coerce and validate.
function toNumber(value: number | string | null | undefined, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function emptyToNull(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function mapSettings(row: SettingsRow): StoreSettings {
  const method: ContactMethod =
    row.contact_method === "whatsapp" ? "whatsapp" : "telegram";

  return {
    storeName: emptyToNull(row.store_name) ?? DEFAULT_SETTINGS.storeName,
    logoUrl: emptyToNull(row.logo_url),
    contactMethod: method,
    telegramLink: emptyToNull(row.telegram_link) ?? DEFAULT_SETTINGS.telegramLink,
    whatsappLink: emptyToNull(row.whatsapp_link),
  };
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    iconUrl: emptyToNull(row.icon_url),
    sortOrder: toNumber(row.sort_order),
  };
}

function mapProduct(row: ProductRow): Product {
  const price = toNumber(row.price);
  const rawOld = row.old_price === null ? null : toNumber(row.old_price, 0);
  const oldPrice = rawOld !== null && rawOld > price ? rawOld : null;

  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    description: emptyToNull(row.description),
    price,
    oldPrice,
    imageUrl: emptyToNull(row.image_url),
    badge: emptyToNull(row.badge),
    rating: toNumber(row.rating),
    ratingCount: toNumber(row.rating_count),
    isTrending: row.is_trending === true,
  };
}

export async function getSettings(): Promise<StoreSettings> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("settings")
    .select("store_name, logo_url, contact_method, telegram_link, whatsapp_link")
    .eq("id", 1)
    .maybeSingle<SettingsRow>();

  if (error) {
    console.error("[store] settings load failed:", error.message);
    throw new Error(LOAD_ERROR);
  }

  return data ? mapSettings(data) : DEFAULT_SETTINGS;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, icon_url, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .returns<CategoryRow[]>();

  if (error) {
    console.error("[store] categories load failed:", error.message);
    throw new Error(LOAD_ERROR);
  }

  return (data ?? []).map(mapCategory);
}

export async function getProducts(): Promise<Product[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, category_id, name, description, price, old_price, image_url, badge, rating, rating_count, is_trending"
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .returns<ProductRow[]>();

  if (error) {
    console.error("[store] products load failed:", error.message);
    throw new Error(LOAD_ERROR);
  }

  return (data ?? []).map(mapProduct);
}

export async function getStorefrontData(): Promise<StorefrontData> {
  const [settings, categories, products] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts(),
  ]);
  return { settings, categories, products };
}