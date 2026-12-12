// components/admin/product-row.tsx (NEW)
"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { ImageOff, Pencil } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteProductAction, toggleProductFlagAction } from "@/lib/admin/products-actions";
import { formatPrice } from "@/lib/money";
import type { Product } from "@/lib/types";

type FlagName = "isActive" | "isTrending";
type Flags = { isActive: boolean; isTrending: boolean };
type FlagUpdate = { flag: FlagName; value: boolean };

type ProductRowProps = {
  product: Product & { isActive: boolean; categoryName: string | null };
};

type FlagSwitchProps = {
  label: string;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
};

function FlagSwitch({ label, checked, disabled, onToggle }: FlagSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm text-ink disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className={`relative inline-block h-6 w-11 shrink-0 rounded-full border border-line transition-colors ${
          checked ? "bg-gold" : "bg-panel-2"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full transition-transform ${
            checked ? "translate-x-5 bg-vault" : "bg-muted"
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export function ProductRow({ product }: ProductRowProps) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  // Optimistic state flips straight away and snaps back by itself if the save fails.
  const [flags, applyFlag] = useOptimistic<Flags, FlagUpdate>(
    { isActive: product.isActive, isTrending: product.isTrending },
    (current, update): Flags => ({ ...current, [update.flag]: update.value }),
  );

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  function handleToggle(flag: FlagName) {
    const next = !flags[flag];
    startTransition(async () => {
      applyFlag({ flag, value: next });
      const result = await toggleProductFlagAction(product.id, flag, next);
      if (!result.ok) {
        setMessage(result.message ?? "Could not save. Please try again.");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-line bg-panel p-3">
      <div className="flex gap-3">
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-panel-2 text-muted">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={`Photo of ${product.name}`}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <ImageOff aria-hidden="true" className="size-6" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{product.name}</p>
          <p className="truncate text-sm text-muted">{product.categoryName ?? "No category"}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-heading font-semibold text-gold">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice !== null ? (
              <span className="text-sm text-muted line-through">
                {formatPrice(product.oldPrice)}
              </span>
            ) : null}
            {!flags.isActive ? (
              <span className="rounded-full bg-danger/15 px-2 py-0.5 text-xs text-danger">
                Hidden
              </span>
            ) : null}
            {product.badge ? (
              <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold">
                {product.badge}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-3">
        <FlagSwitch
          label="Visible"
          checked={flags.isActive}
          disabled={isPending}
          onToggle={() => handleToggle("isActive")}
        />
        <FlagSwitch
          label="Trending"
          checked={flags.isTrending}
          disabled={isPending}
          onToggle={() => handleToggle("isTrending")}
        />
        <div className="ml-auto flex items-center gap-2">
          <Link
            href={`/admin/products/${product.id}`}
            aria-label={`Edit ${product.name}`}
            className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-panel-2 text-ink hover:border-gold"
          >
            <Pencil aria-hidden="true" className="size-5" />
          </Link>
          <ConfirmButton
            onConfirm={() => deleteProductAction(product.id)}
            title="Delete this product?"
            text="This removes it from the store for good."
            confirmLabel="Delete"
            ariaLabel={`Delete ${product.name}`}
          />
        </div>
      </div>

      {message ? (
        <p role="status" className="mt-2 text-sm text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}