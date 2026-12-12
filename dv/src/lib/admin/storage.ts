// lib/admin/storage.ts (NEW)
import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type ImageBucket = "category-icons" | "product-images" | "branding";

// Only these buckets may ever be touched by delete, even if a URL says otherwise.
const BUCKETS: readonly string[] = ["category-icons", "product-images", "branding"];

// Vercel caps request bodies at about 4.5 MB, so 3 MB leaves room for the form.
const MAX_BYTES = 3 * 1024 * 1024;

// The extension comes from the MIME type, never from the file name the browser sent.
const EXTENSIONS = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const PUBLIC_MARKER = "/storage/v1/object/public/";

type UploadResult = { ok: true; url: string } | { ok: false; message: string };

// An empty file input still sends a zero-byte File, so treat that as "nothing chosen".
export function getUploadedFile(formData: FormData, field: string): File | null {
  const entry = formData.get(field);
  return entry instanceof File && entry.size > 0 ? entry : null;
}

export async function uploadImage(bucket: ImageBucket, file: File): Promise<UploadResult> {
  const extension = EXTENSIONS.get(file.type);
  if (!extension) {
    return { ok: false, message: "That file is not an image we can use. Use JPG, PNG, WEBP or GIF." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, message: "That image is too big. Keep it under 3 MB." };
  }

  try {
    const supabase = createAdminClient();
    const path = `${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) {
      console.error("[storage] upload failed:", error.message);
      return { ok: false, message: "We could not upload that image. Please try again." };
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { ok: true, url: data.publicUrl };
  } catch (error) {
    console.error("[storage] upload crashed:", error);
    return { ok: false, message: "We could not upload that image. Please try again." };
  }
}

// Best effort: a leftover file in storage is harmless, a failed save is not.
export async function deleteStoredImage(url: string | null): Promise<void> {
  if (!url) return;

  try {
    const start = url.indexOf(PUBLIC_MARKER);
    if (start === -1) return;

    const rest = url.slice(start + PUBLIC_MARKER.length).split("?")[0];
    const slash = rest.indexOf("/");
    if (slash <= 0) return;

    const bucket = rest.slice(0, slash);
    const path = decodeURIComponent(rest.slice(slash + 1));
    if (!BUCKETS.includes(bucket) || path.length === 0) return;

    const supabase = createAdminClient();
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) {
      console.error("[storage] delete failed:", error.message);
    }
  } catch (error) {
    console.error("[storage] delete crashed:", error);
  }
}