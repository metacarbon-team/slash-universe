// Aggregations: Slash's row of figures about everything a list holds, like a count and a total, each
// with what it counts, a dot between two. It goes first in a Table toolbar, over the filters, and
// follows them: the figures are for the rows the filters leave.
//
//   <Aggregations.Root aria-label="Totals">
//     <Aggregations.Item value="870" label="count" />
//     <Aggregations.Item value="$12,387,075.69" label="money in" />
//     <Aggregations.Item leading={<ProgressCircle value={12} max={20} size="sm" aria-hidden />} value="12 of 20" label="matched" />
//   </Aggregations.Root>

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { tv } from "../lib/tv";

export const aggregationsStyles = tv({
  slots: {
    root: "flex min-w-0 flex-wrap items-center gap-2 typography-body-medium",
    // A dot before every figure from the second on, 8px from each side.
    item: "flex items-center gap-1 not-first:before:pr-1 not-first:before:text-neutral-subtle-default not-first:before:content-['·']",
    // A progress circle before the figure, 4px from it as the label is.
    leading: "flex shrink-0 items-center",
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
  /** Before the figure: a small ProgressCircle for a part of a whole, like 12 of 20 receipts matched. */
  leading?: ReactNode;
};

/** One figure and what it counts. */
function Item({ value, label, leading, className, ...props }: AggregationsItemProps) {
  return (
    <span className={s.item({ className })} {...props}>
      {leading ? <span className={s.leading()}>{leading}</span> : null}
      <span className={s.value()}>{value}</span>
      <span className={s.label()}>{label}</span>
    </span>
  );
}

/** Slash's aggregation row, as compound parts. */
export const Aggregations = { Root, Item };
