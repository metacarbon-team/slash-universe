// Table toolbar: what sits right over a table and belongs to it. Aggregations first, then the
// filters: search, filter pills, and a sort at the end. It's the table's, not the page's, so a page
// with two tables has two, each over its own.
//
//   <TableToolbar.Root>
//     <Aggregations.Root>…</Aggregations.Root>
//     <TableToolbar.Filters>
//       <FilterPill.Search label="Search" />
//       <FilterPill label="Status" options={statuses} multiple />
//       <TableToolbar.Actions><FilterPill.Sort … /></TableToolbar.Actions>
//     </TableToolbar.Filters>
//   </TableToolbar.Root>
//   <Table.Root>…</Table.Root>

import type { ComponentPropsWithoutRef } from "react";
import { tv } from "../lib/tv";

export const tableToolbarStyles = tv({
  slots: {
    // Slash's toolbar section: 24px sides, as the page header and the table's first column, 16px over
    // and under, the aggregations 16px over the filters, a rule under it.
    root: "flex min-w-0 flex-col gap-4 border-b border-neutral-normal-default bg-surface-neutral px-[var(--inset-x,1.5rem)] py-4 mx-[calc(var(--bleed-x,0px)*-1)]",
    filters: "flex min-w-0 flex-wrap items-center gap-2",
    actions: "ml-auto flex shrink-0 items-center gap-2",
  },
});

const s = tableToolbarStyles();

/** The section over a table: Aggregations, then TableToolbar.Filters. Either can stand alone. */
function Root({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={s.root({ className })} {...props} />;
}

/** The row of search and filter pills. Wraps when it runs out of room. */
function Filters({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={s.filters({ className })} {...props} />;
}

/** Controls at the end of the filters, like a sort or an action on the picked rows. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={s.actions({ className })} {...props} />;
}

/** The section over a table, as compound parts. */
export const TableToolbar = { Root, Filters, Actions };
