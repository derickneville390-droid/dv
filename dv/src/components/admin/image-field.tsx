// components/admin/image-field.tsx (NEW)
"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";

type ImageFieldProps = {
  name: string;
  label: string;
  currentUrl?: string | null;
  removeName?: string;
  hint?: string;
  round?: boolean;
};

const MAX_BYTES = 3 * 1024 * 1024;

export function ImageField({
  name,
  label,
  currentUrl,
  removeName,
  hint,
  round = false,
}: ImageFieldProps) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Runs on every change and on unmount, so old blob URLs never pile up.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreviewUrl(null);
      setError(null);
      return;
    }

    // Only a convenience: the server checks the size again.
    if (file.size > MAX_BYTES) {
      event.target.value = "";
      setPreviewUrl(null);
      setError("That image is too big. Keep it under 3 MB.");
      return;
    }

    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
  }

  const shownUrl = previewUrl ?? currentUrl ?? null;
  const shape = round ? "rounded-full" : "rounded-2xl";
  const canRemove = Boolean(currentUrl) && Boolean(removeName) && !previewUrl;

  return (
    <div className="rounded-2xl border border-line bg-panel p-4">
      <p className="mb-3 text-sm font-medium text-ink">{label}</p>

      <div className="flex items-center gap-4">
        <div
          className={`flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border border-line bg-panel-2 text-muted ${shape}`}
        >
          {shownUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownUrl}
              alt={`${label} preview`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-8 w-8" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {/* The real input is hidden but still focusable, so keyboards work. */}
          <input
            id={inputId}
            type="file"
            name={name}
            accept="image/jpeg,image/png,image/webp,image/gif"
            aria-label={label}
            onChange={handleChange}
            className="peer sr-only"
          />
          <label
            htmlFor={inputId}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-panel-2 px-4 text-sm font-semibold text-ink transition hover:border-gold peer-focus-visible:ring-2 peer-focus-visible:ring-gold"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {shownUrl ? "Change image" : "Choose image"}
          </label>

          {error ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      {canRemove ? (
        <label className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            name={removeName}
            value="1"
            className="h-5 w-5 accent-gold"
          />
          Remove image
        </label>
      ) : null}

      {hint ? <p className="mt-3 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}