// lib/admin/products-actions.ts (NEW)
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/session";
import { deleteStoredImage, getUploadedFile, uploadImage } from "@/lib/admin/storage";
import { parseProductForm } from "@/lib/admin/validation";
import type { ActionState } from "@/lib/types";

const GENERIC_ERROR = "Something went wrong. Please try again.";
const idSchema = z.uuid();

function fail(message: string): ActionState {
  return { ok: false, message };
}

// The storefront shows products too, so "/" must refresh with the admin pages.
function revalidateProductPages(): void {
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function saveProductAction(
  prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  // A filled but broken id means the form was tampered with, so we stop
  // instead of silently creating a new product.
  const rawId = formData.get("id");
  let id: string | null = null;
  if (typeof rawId === "string" && rawId !== "") {
    const idCheck = idSchema.safeParse(rawId);
    if (!idCheck.success) return fail("That product could not be found.");
    id = idCheck.data;
  }

  const parsed = parseProductForm(formData);
  if (!parsed.ok) return fail(parsed.message);
  const input = parsed.data;

  const supabase = createAdminClient();

  if (input.categoryId) {
    const { data: category, error } = await supabase
      .from("categories")
      .select("id")
      .eq("id", input.categoryId)
      .maybeSingle();
    if (error) {
      console.error("[products] category check failed:", error.message);
      return fail(GENERIC_ERROR);
    }
    if (!category) return fail("That category no longer exists. Please pick another one.");
  }

  // Needed so the old image can be cleaned up once the new data is saved.
  let oldImageUrl: string | null = null;
  if (id) {
    const { data, error } = await supabase
      .from("products")
      .select("id, image_url")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[products] load before update failed:", error.message);
      return fail(GENERIC_ERROR);
    }
    const existing = data as { image_url: string | null } | null;
    if (!existing) return fail("This product no longer exists.");
    oldImageUrl = existing.image_url;
  }

  const removeImage = formData.get("removeImage") === "1";
  const file = getUploadedFile(formData, "image");
  let newImageUrl: string | null = null;
  if (file) {
    const upload = await uploadImage("product-images", file);
    if (!upload.ok) return fail(upload.message);
    newImageUrl = upload.url;
  }

  const row: Record<string, string | number | boolean | null> = {
    name: input.name,
    description: input.description,
    price: input.price,
    old_price: input.oldPrice,
    category_id: input.categoryId,
    badge: input.badge,
    rating: input.rating,
    rating_count: input.ratingCount,
    is_trending: input.isTrending,
    is_active: input.isActive,
  };
  if (newImageUrl) {
    row.image_url = newImageUrl;
  } else if (id && removeImage) {
    row.image_url = null;
  }

  let writeError: string | null = null;
  if (id) {
    const { data: updated, error } = await supabase
      .from("products")
      .update(row)
      .eq("id", id)
      .select("id");
    if (error) {
      console.error("[products] update failed:", error.message);
      writeError = GENERIC_ERROR;
    } else if (!updated || updated.length === 0) {
      writeError = "This product no longer exists.";
    }
  } else {
    const { error } = await supabase.from("products").insert(row);
    if (error) {
      console.error("[products] insert failed:", error.message);
      writeError = GENERIC_ERROR;
    }
  }

  if (writeError) {
    // Do not leave an orphan file behind when the row was not saved.
    if (newImageUrl) await deleteStoredImage(newImageUrl);
    return fail(writeError);
  }

  if (id && oldImageUrl && (newImageUrl || removeImage)) {
    await deleteStoredImage(oldImageUrl);
  }

  revalidateProductPages();
  // redirect throws on purpose, so it stays outside any try/catch.
  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  await requireAdmin();

  const idCheck = idSchema.safeParse(id);
  if (!idCheck.success) return fail("That product could not be found.");

  const supabase = createAdminClient();
  const { data, error: readError } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", idCheck.data)
    .maybeSingle();
  if (readError) {
    console.error("[products] load before delete failed:", readError.message);
    return fail(GENERIC_ERROR);
  }

  const { error } = await supabase.from("products").delete().eq("id", idCheck.data);
  if (error) {
    console.error("[products] delete failed:", error.message);
    return fail(GENERIC_ERROR);
  }

  const existing = data as { image_url: string | null } | null;
  await deleteStoredImage(existing?.image_url ?? null);

  revalidateProductPages();
  return { ok: true, message: "Product deleted." };
}

export async function toggleProductFlagAction(
  id: string,
  flag: "isActive" | "isTrending",
  value: boolean,
): Promise<ActionState> {
  await requireAdmin();

  const idCheck = idSchema.safeParse(id);
  if (!idCheck.success) return fail("That product could not be found.");
  if (flag !== "isActive" && flag !== "isTrending") return fail(GENERIC_ERROR);
  if (typeof value !== "boolean") return fail(GENERIC_ERROR);

  const column = flag === "isActive" ? "is_active" : "is_trending";
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .update({ [column]: value })
    .eq("id", idCheck.data)
    .select("id");
  if (error) {
    console.error("[products] toggle failed:", error.message);
    return fail(GENERIC_ERROR);
  }
  if (!data || data.length === 0) return fail("This product no longer exists.");

  revalidateProductPages();
  return { ok: true, message: "Saved." };
}