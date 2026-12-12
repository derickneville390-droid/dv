// components/store/category-row.tsx (NEW)
"use client";

import { Sparkles, Tag } from "lucide-react";
import type { Category } from "@/lib/types";

type CategoryRowProps = {
  categories: Category[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
};

type ChipProps = {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
};

function Chip({ label, active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex w-16 shrink-0 snap-start flex-col items-center gap-1.5"
    >
      <span
        className={`flex size-14 items-center justify-center overflow-hidden rounded-full border bg-panel-2 transition ${
          active ? "border-gold text-gold ring-2 ring-gold" : "border-line text-muted"
        }`}
      >
        {children}
      </span>
      <span
        className={`w-full truncate text-center text-xs ${active ? "text-gold" : "text-muted"}`}
      >
        {label}
      </span>
    </button>
  );
}

export function CategoryRow({ categories, activeId, onSelect }: CategoryRowProps) {
  if (categories.length === 0) return null;

  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-1">
      <Chip label="All" active={activeId === null} onClick={() => onSelect(null)}>
        <Sparkles className="size-6" aria-hidden="true" />
      </Chip>
      {categories.map((category) => (
        <Chip
          key={category.id}
          label={category.name}
          active={activeId === category.id}
          // Tapping the active category again clears the filter.
          onClick={() => onSelect(activeId === category.id ? null : category.id)}
        >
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
            <Tag className="size-6" aria-hidden="true" />
          )}
        </Chip>
      ))}
    </div>
  );
}