// lib/admin/settings-actions.ts (NEW)
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSettings } from "@/lib/data/store";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/session";
import {
  deleteStoredImage,
  getUploadedFile,
  uploadImage,
} from "@/lib/admin/storage";
import type { ActionState } from "@/lib/types";

const schema = z.object({
  storeName: z
    .string()
    .trim()
    .min(1, "Enter a store name.")
    .max(40, "The store name can be at most 40 characters."),
  contactMethod: z.enum(["telegram", "whatsapp"], {
    error: "Choose Telegram or WhatsApp.",
  }),
});

// Digits, spaces, dashes, brackets and one optional leading +
const PHONE_CHARS = /^\+?[\d\s\-()]+$/;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
}

type WhatsappResult =
  | { ok: true; value: string | null }
  | { ok: false; message: string };

// The storefront turns a clean number into a wa.me link, so we store it clean.
function normaliseWhatsapp(raw: string): WhatsappResult {
  if (raw === "") return { ok: true, value: null };

  if (PHONE_CHARS.test(raw)) {
    const cleaned = raw.replace(/[\s\-()]/g, "");
    const digitCount = cleaned.replace("+", "").length;
    if (digitCount < 7 || digitCount > 15) {
      return {
        ok: false,
        message:
          "The WhatsApp number needs 7 to 15 digits, including the country code.",
      };
    }
    return { ok: true, value: cleaned };
  }

  if (isHttpsUrl(raw)) return { ok: true, value: raw };

  return {
    ok: false,
    message:
      "Enter your WhatsApp number with the country code, or a full https:// link.",
  };
}

export async function saveSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = schema.safeParse({
    storeName: text(formData, "storeName"),
    contactMethod: text(formData, "contactMethod"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }
  const { storeName, contactMethod } = parsed.data;

  const telegramLink = text(formData, "telegramLink").trim();
  if (!isHttpsUrl(telegramLink)) {
    return {
      ok: false,
      message:
        "The Telegram link must start with https://, for example https://t.me/yourname.",
    };
  }

  const whatsapp = normaliseWhatsapp(text(formData, "whatsappLink").trim());
  if (!whatsapp.ok) return { ok: false, message: whatsapp.message };
  if (contactMethod === "whatsapp" && whatsapp.value === null) {
    return { ok: false, message: "Add your WhatsApp number or link first." };
  }

  const removeLogo = text(formData, "removeLogo") === "1";
  const logoFile = getUploadedFile(formData, "logo");

  let uploadedUrl: string | null = null;

  try {
    const current = await getSettings();

    // Upload first so a bad image stops the save before anything changes.
    if (logoFile) {
      const upload = await uploadImage("branding", logoFile);
      if (!upload.ok) return { ok: false, message: upload.message };
      uploadedUrl = upload.url;
    }

    const newLogoUrl = uploadedUrl ?? (removeLogo ? null : current.logoUrl);

    const { error } = await createAdminClient()
      .from("settings")
      .upsert(
        {
          id: 1,
          store_name: storeName,
          logo_url: newLogoUrl,
          contact_method: contactMethod,
          telegram_link: telegramLink,
          whatsapp_link: whatsapp.value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

    if (error) {
      console.error("[settings] save failed", error);
      // Do not leave an orphan file behind.
      if (uploadedUrl) await deleteStoredImage(uploadedUrl);
      return {
        ok: false,
        message: "Could not save your settings. Please try again.",
      };
    }

    // Only clean up the old logo once the new settings are safely saved.
    if (current.logoUrl && current.logoUrl !== newLogoUrl) {
      await deleteStoredImage(current.logoUrl);
    }
  } catch (err) {
    console.error("[settings] unexpected error", err);
    if (uploadedUrl) await deleteStoredImage(uploadedUrl);
    return {
      ok: false,
      message: "Something went wrong. Please try again.",
    };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  revalidatePath("/");
  // The store name in the admin bar lives in the panel layout.
  revalidatePath("/admin", "layout");

  return { ok: true, message: "Settings saved." };
}