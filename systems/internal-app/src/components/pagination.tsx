"use client";

// Pagination: moves through a long list a page at a time, like canvases under a table. It shows
// the first and last pages, the pages around the current one, and an ellipsis for the rest, so it
// keeps its width from page to page. Compact, it shows "3 of 12" between Previous and Next.
//
//   <Pagination page={page} pageCount={12} onPageChange={setPage} />
//   <Pagination compact page={page} pageCount={12} onPageChange={setPage} />

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn, tv } from "../lib/tv";
import { iconButtonStyles } from "./icon-button";

type Size = "sm" | "md";

// A page's number, quiet until hovered, like a ghost button. The current page takes the selected
// fill and stays put: pressing it does nothing.
const pageButton = tv({
  base: "inline-flex shrink-0 items-center justify-center rounded-sm px-1 text-label-13 text-secondary tabular-nums transition select-none hover:bg-muted hover:text-primary active:bg-selected aria-[current=page]:bg-selected aria-[current=page]:text-label-13-medium aria-[current=page]:text-primary",
  variants: { size: { sm: "h-control-sm min-w-control-sm", md: "h-control-md min-w-control-md" } },
  defaultVariants: { size: "md" },
});

// The ellipsis takes a page's place, so the row doesn't shift.
const gap = tv({
  base: "inline-flex shrink-0 items-center justify-center text-label-13 text-tertiary select-none",
  variants: { size: { sm: "h-control-sm min-w-control-sm", md: "h-control-md min-w-control-md" } },
  defaultVariants: { size: "md" },
});

/** The pages to show, null for an ellipsis. Past seven pages it's always seven slots, so the width holds. */
function pages(page: number, pageCount: number): (number | null)[] {
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pageCount <= 7) return run(1, pageCount);
  if (page <= 4) return [...run(1, 5), null, pageCount];
  if (page >= pageCount - 3) return [1, null, ...run(pageCount - 4, pageCount)];
  return [1, null, page - 1, page, page + 1, null, pageCount];
}

export type PaginationProps = {
  /** The page showing, counted from 1. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** Called with the page to show, from Previous, Next or a page's number. */
  onPageChange: (page: number) => void;
  /** "3 of 12" between Previous and Next instead of the pages' numbers, for a narrow space like a side panel. */
  compact?: boolean;
  /** Medium, 32px, beside a table; small, 28px, in a dense panel. */
  size?: Size;
  /** What screen readers call it. "Pagination" by default; name the list when a page has two. */
  label?: string;
  className?: string;
};

export function Pagination({ page, pageCount, onPageChange, compact = false, size = "md", label = "Pagination", className }: PaginationProps) {
  const arrow = iconButtonStyles({ variant: "ghost", size });
  return (
    <nav aria-label={label} className={cn("flex items-center gap-1", className)}>
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className={arrow}>
        <CaretLeft />
      </button>
      {compact ? (
        <span className="px-2 text-label-13 text-secondary tabular-nums">
          {page} of {pageCount}
        </span>
      ) : (
        pages(page, pageCount).map((p, i) =>
          p == null ? (
            <span key={`gap-${i}`} aria-hidden className={gap({ size })}>
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => p !== page && onPageChange(p)}
              className={pageButton({ size })}
            >
              {p}
            </button>
          ),
        )
      )}
      <button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} className={arrow}>
        <CaretRight />
      </button>
    </nav>
  );
}
