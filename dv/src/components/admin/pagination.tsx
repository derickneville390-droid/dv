// components/admin/pagination.tsx (NEW)
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  pageCount: number;
  basePath: string;
  params: Record<string, string>;
};

const linkClass =
  "inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-line bg-panel px-4 font-heading text-sm font-semibold text-ink hover:border-gold";
const disabledClass =
  "inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-line bg-panel px-4 font-heading text-sm font-semibold text-muted opacity-40";

export function Pagination({ page, pageCount, basePath, params }: PaginationProps) {
  if (pageCount <= 1) return null;

  // Page 1 has no "page" param so its link matches the default address.
  function hrefFor(target: number): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== "") search.set(key, value);
    }
    search.delete("page");
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 py-4">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          Previous
        </span>
      )}
      <span className="text-sm text-muted">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>
          Next
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          Next
          <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      )}
    </nav>
  );
}