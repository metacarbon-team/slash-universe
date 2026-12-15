// Aggregations: Slash's row of figures about everything a list holds, like a count and a total, each
// with what it counts, a dot between two. It goes first in a Table toolbar, over the filters, and
// follows them: the figures are for the rows the filters leave.
//
//   <Aggregations.Root aria-label="Totals">
//     <Aggregations.Item progressCircle={{ value: 12, max: 20 }} value="12 of 20" label="matched" />
//     <Aggregations.Item value="870" label="count" />
//     <Aggregations.Item value="$12,387,075.69" label="money in" />
//   </Aggregations.Root>

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { tv } from "../lib/tv";
import { ProgressCircle, type ProgressCircleProps } from "./progress-circle";

export const aggregationsStyles = tv({
  slots: {
    root: "flex min-w-0 flex-wrap items-center gap-2 typography-body-medium",
    // A dot before every figure from the second on, 8px from each side.
    item: "flex items-center gap-1 not-first:before:pr-1 not-first:before:text-neutral-subtle-default not-first:before:content-['·']",
    // A progress circle or anything else before the figure, 8px from it, a little farther than the label.
    leading: "mr-1 flex shrink-0 items-center",
    value: "text-neutral-prominent-default tabular-nums",
    label: "text-neutral-subtle-default",
  },
});

const s = aggregationsStyles();

/** The row of figures. Give it an aria-label when the page has more than one. */
function Root({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div role="group" className={s.root({ className })} {...props} />;
}

export type AggregationsItemProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  /** The figure, like $65,162.33 or 870. */
  value: ReactNode;
  /** What it counts, after the figure, like to approve or money in. */
  label: ReactNode;
  /**
   * A progress circle before the figure, for a part of a whole, like 12 of 20 receipts matched. Always
   * 16px, and hidden from screen readers: the figure says the same. Put the item first.
   */
  progressCircle?: Pick<ProgressCircleProps, "value" | "min" | "max" | "color">;
  /** Anything else before the figure. progressCircle wins when both are set. */
  leading?: ReactNode;
};

/** One figure and what it counts. */
function Item({ value, label, progressCircle, leading, className, ...props }: AggregationsItemProps) {
  const before = progressCircle ? <ProgressCircle {...progressCircle} size="sm" aria-hidden /> : leading;
  return (
    <span className={s.item({ className })} {...props}>
      {before ? <span className={s.leading()}>{before}</span> : null}
      <span className={s.value()}>{value}</span>
      <span className={s.label()}>{label}</span>
    </span>
  );
}

/** Slash's aggregation row, as compound parts. */
export const Aggregations = { Root, Item };
