// lib/types.ts (NEW)
export type ContactMethod = "telegram" | "whatsapp";

export type Category = {
  id: string;
  name: string;
  iconUrl: string | null;
  sortOrder: number;
};

export type Product = {
  id: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  imageUrl: string | null;
  badge: string | null;
  rating: number;
  ratingCount: number;
  isTrending: boolean;
};

export type StoreSettings = {
  storeName: string;
  logoUrl: string | null;
  contactMethod: ContactMethod;
  telegramLink: string;
  whatsappLink: string | null;
};

export type StorefrontData = {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
};

export type CartLine = {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  qty: number;
};

export type ActionState = { ok: boolean; message: string | null };