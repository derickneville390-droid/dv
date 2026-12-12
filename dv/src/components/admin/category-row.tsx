"use client";

import { useState } from "react";
import { ChevronDown, ImageOff } from "lucide-react";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteCategoryAction } from "@/lib/admin/categories-actions";

type CategoryRowProps = {
  category: {
    id: string;
    name: string;
    iconUrl: string | null;
    productCount: number;
  };
};

export function CategoryRow({ category }: CategoryRowProps) {
  const [open, setOpen] = useState(false);
  const panelId = `category-edit-${category.id}`;
  const count = category.productCount;

  return (
    <div className="rounded-2xl border border-line bg-panel p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-panel-2 text-muted">
          {category.iconUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.iconUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <ImageOff aria-hidden="true" className="size-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{category.name}</p>
          <p className="text-sm text-muted">
            {count} {count === 1 ? "product" : "products"}
          </p>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line bg-panel-2 px-3 text-sm font-semibold text-ink hover:border-gold"
        >
          Edit
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        <ConfirmButton
          onConfirm={() => deleteCategoryAction(category.id)}
          title="Delete this category?"
          text={
            count > 0
              ? `The ${count} ${count === 1 ? "product" : "products"} in it will stay in the store but will have no category.`
              : "This removes the category for good."
          }
          confirmLabel="Delete"
          ariaLabel={`Delete ${category.name}`}
        />
      </div>

      {open ? (
        <div id={panelId} className="mt-3 border-t border-line pt-3">
          <CategoryForm category={category} />
        </div>
      ) : null}
    </div>
  );
}