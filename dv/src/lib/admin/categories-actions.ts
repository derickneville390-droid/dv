// lib/admin/categories-actions.ts (NEW)
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/session";
import { deleteStoredImage, getUploadedFile, uploadImage } from "@/lib/admin/storage";
import type { ActionState } from "@/lib/types";

const saveSchema = z.object({
  id: z.uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Please type a category name.")
    .max(40, "Keep the name under 40 characters."),
});

type SortRow = { sort_order: number | string };
type IconRow = { icon_url: string | null };

const GENERIC_ERROR = "We could not save that category. Please try again.";

// Every change here shows up in the admin lists, the dashboard and the storefront.
function refreshPages() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function saveCategoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const rawId = formData.get("id");
  const parsed = saveSchema.safeParse({
    id: typeof rawId === "string" && rawId !== "" ? rawId : undefined,
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const { id, name } = parsed.data;
  const removeIcon = formData.get("removeIcon") === "1";
  const iconFile = getUploadedFile(formData, "icon");

  // Upload first so a bad file stops the save before anything is written.
  let newIconUrl: string | null = null;
  if (iconFile) {
    const uploaded = await uploadImage("category-icons", iconFile);
    if (!uploaded.ok) return { ok: false, message: uploaded.message };
    newIconUrl = uploaded.url;
  }

  try {
    const supabase = createAdminClient();

    if (!id) {
      // New categories go to the end of the list.
      const { data: last, error: sortError } = await supabase
        .from("categories")
        .select("sort_order")
        .order("sort_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (sortError) {
        console.error("[categories] sort lookup failed:", sortError.message);
        await deleteStoredImage(newIconUrl);
        return { ok: false, message: GENERIC_ERROR };
      }

      const nextOrder = Number((last as SortRow | null)?.sort_order ?? 0) + 1;

      const { error: insertError } = await supabase
        .from("categories")
        .insert({ name, icon_url: newIconUrl, sort_order: nextOrder });
      if (insertError) {
        console.error("[categories] insert failed:", insertError.message);
        await deleteStoredImage(newIconUrl);
        return { ok: false, message: GENERIC_ERROR };
      }

      refreshPages();
      return { ok: true, message: "Category added." };
    }

    // Remember the old icon so it can be cleaned up after a successful save.
    const { data: existing, error: lookupError } = await supabase
      .from("categories")
      .select("icon_url")
      .eq("id", id)
      .maybeSingle();
    if (lookupError) {
      console.error("[categories] lookup failed:", lookupError.message);
      await deleteStoredImage(newIconUrl);
      return { ok: false, message: GENERIC_ERROR };
    }
    if (!existing) {
      await deleteStoredImage(newIconUrl);
      return { ok: false, message: "That category no longer exists." };
    }
    const oldIconUrl = (existing as IconRow).icon_url;

    // A new file wins over "remove"; no change leaves the icon column alone.
    const changes: { name: string; icon_url?: string | null } = { name };
    if (newIconUrl) {
      changes.icon_url = newIconUrl;
    } else if (removeIcon) {
      changes.icon_url = null;
    }

    const { error: updateError } = await supabase
      .from("categories")
      .update(changes)
      .eq("id", id);
    if (updateError) {
      console.error("[categories] update failed:", updateError.message);
      await deleteStoredImage(newIconUrl);
      return { ok: false, message: GENERIC_ERROR };
    }

    if (newIconUrl || removeIcon) {
      await deleteStoredImage(oldIconUrl);
    }

    refreshPages();
    return { ok: true, message: "Category saved." };
  } catch (error) {
    console.error("[categories] save crashed:", error);
    await deleteStoredImage(newIconUrl);
    return { ok: false, message: GENERIC_ERROR };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionState> {
  await requireAdmin();

  const idCheck = z.uuid().safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "That category could not be found." };
  }

  try {
    const supabase = createAdminClient();

    const { data, error: lookupError } = await supabase
      .from("categories")
      .select("icon_url")
      .eq("id", idCheck.data)
      .maybeSingle();
    if (lookupError) {
      console.error("[categories] lookup before delete failed:", lookupError.message);
      return { ok: false, message: "We could not delete that category. Please try again." };
    }

    // Products keep existing; they just lose this category.
    const { error: detachError } = await supabase
      .from("products")
      .update({ category_id: null })
      .eq("category_id", idCheck.data);
    if (detachError) {
      console.error("[categories] detach products failed:", detachError.message);
      return { ok: false, message: "We could not delete that category. Please try again." };
    }

    const { error: deleteError } = await supabase
      .from("categories")
      .delete()
      .eq("id", idCheck.data);
    if (deleteError) {
      console.error("[categories] delete failed:", deleteError.message);
      return { ok: false, message: "We could not delete that category. Please try again." };
    }

    await deleteStoredImage((data as IconRow | null)?.icon_url ?? null);

    refreshPages();
    revalidatePath("/admin/products");
    return { ok: true, message: "Category deleted." };
  } catch (error) {
    console.error("[categories] delete crashed:", error);
    return { ok: false, message: "We could not delete that category. Please try again." };
  }
}