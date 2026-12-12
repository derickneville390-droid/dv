// lib/admin/validation.ts (NEW)
import { z } from "zod";

export type ProductInput = {
  name: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  categoryId: string | null;
  badge: string | null;
  rating: number;
  ratingCount: number;
  isTrending: boolean;
  isActive: boolean;
};

const MAX_MONEY = 1_000_000;

const productSchema = z
  .object({
    name: z
      .string()
      .min(1, "Please enter a product name.")
      .max(120, "The name can be at most 120 characters."),
    description: z.string().max(2000, "The description can be at most 2000 characters."),
    price: z
      .number({ error: "Please enter a valid price, for example 39.99." })
      .min(0, "The price cannot be negative.")
      .max(MAX_MONEY, "The price is too high."),
    oldPrice: z
      .number({ error: "Please enter a valid old price, or leave it empty." })
      .min(0, "The old price cannot be negative.")
      .max(MAX_MONEY, "The old price is too high.")
      .nullable(),
    categoryId: z.uuid("Please choose a valid category.").nullable(),
    badge: z.string().max(20, "The badge can be at most 20 characters."),
    rating: z
      .number({ error: "The rating must be a number from 0 to 5." })
      .min(0, "The rating must be a number from 0 to 5.")
      .max(5, "The rating must be a number from 0 to 5."),
    ratingCount: z
      .number({ error: "The rating count must be a whole number from 0 to 1,000,000." })
      .int("The rating count must be a whole number from 0 to 1,000,000.")
      .min(0, "The rating count must be a whole number from 0 to 1,000,000.")
      .max(MAX_MONEY, "The rating count must be a whole number from 0 to 1,000,000."),
    isTrending: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((d) => d.oldPrice === null || d.oldPrice > d.price, {
    error: "Old price must be higher than the price.",
    path: ["oldPrice"],
  });

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

// Accepts "39.99" and "39,99". Anything else becomes NaN so zod reports it.
function readNumber(raw: string, integerOnly: boolean): number {
  const pattern = integerOnly ? /^\d+$/ : /^(\d+([.,]\d*)?|[.,]\d+)$/;
  if (!pattern.test(raw)) return Number.NaN;
  return Number(raw.replace(",", "."));
}

// Round before checking so "10.004" and "10.00" are compared fairly.
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function parseProductForm(
  formData: FormData,
): { ok: true; data: ProductInput } | { ok: false; message: string } {
  const rawOldPrice = readText(formData, "oldPrice");
  const rawCategory = readText(formData, "categoryId");
  const rawRating = readText(formData, "rating");
  const rawRatingCount = readText(formData, "ratingCount");

  const result = productSchema.safeParse({
    name: readText(formData, "name"),
    description: readText(formData, "description"),
    price: round2(readNumber(readText(formData, "price"), false)),
    oldPrice: rawOldPrice === "" ? null : round2(readNumber(rawOldPrice, false)),
    categoryId: rawCategory === "" ? null : rawCategory,
    badge: readText(formData, "badge"),
    rating: rawRating === "" ? 0 : round1(readNumber(rawRating, false)),
    ratingCount: rawRatingCount === "" ? 0 : readNumber(rawRatingCount, true),
    isTrending: formData.has("isTrending"),
    isActive: formData.has("isActive"),
  });

  if (!result.success) {
    return {
      ok: false,
      message: result.error.issues[0]?.message ?? "Please check the form and try again.",
    };
  }

  const d = result.data;
  return {
    ok: true,
    data: {
      name: d.name,
      description: d.description === "" ? null : d.description,
      price: d.price,
      oldPrice: d.oldPrice,
      categoryId: d.categoryId,
      badge: d.badge === "" ? null : d.badge,
      rating: d.rating,
      ratingCount: d.ratingCount,
      isTrending: d.isTrending,
      isActive: d.isActive,
    },
  };
}