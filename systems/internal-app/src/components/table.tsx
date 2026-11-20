"use client";

// Table: rows of records people scan, sort and open, like canvases or
// members. Built on React Aria, so rows and cells work with the keyboard and
// screen readers announce sorting and selection.
//
//   <Table aria-label="Members" sortDescriptor={sort} onSortChange={setSort}>
//     <TableHeader>
//       <TableColumn id="name" isRowHeader allowsSorting>Member</TableColumn>
//       <TableColumn id="active" align="end">Last active</TableColumn>
//     </TableHeader>
//     <TableBody items={rows} renderEmptyState={() => <EmptyState … />}>
//       {(row) => <TableRow>…</TableRow>}
//     </TableBody>
//   </Table>

import { CaretDown, CaretUp } from "@phosphor-icons/react";
import {
  Cell as AriaCell,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  type CellProps,
  type ColumnProps,
  type RowProps,
  type TableBodyProps,
  type TableHeaderProps,
  type TableProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cn } from "../lib/tv";

export type { Key, Selection, SortDescriptor } from "react-aria-components";

type Align = "start" | "end";
type Styled<P> = Omit<P, "className"> & { className?: string };

const focusRing = "outline-none data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus";

export function Table({ className, ...props }: Styled<TableProps>) {
  return <AriaTable className={cn("w-full border-separate border-spacing-0 text-label-14 text-primary", className)} {...props} />;
}

export function TableHeader<T extends object>({ className, ...props }: Styled<TableHeaderProps<T>>) {
  return <AriaTableHeader className={cn("text-left", className)} {...props} />;
}

export type TableColumnProps = Styled<Omit<ColumnProps, "children">> & {
  children: ReactNode;
  /** End-align numbers and dates, here and in their cells. */
  align?: Align;
};

export function TableColumn({ children, align = "start", className, ...props }: TableColumnProps) {
  return (
    <AriaColumn
      className={cn(
        "sticky top-0 z-10 border-b border-divider-primary bg-primary px-3 py-2 text-label-12 text-tertiary first:pl-4 last:pr-4",
        "data-allows-sorting:hover:text-primary data-sort-direction:text-primary",
        align === "end" && "text-right",
        focusRing,
        className,
      )}
      {...props}
    >
      {({ allowsSorting, sortDirection }) => (
        <span className={cn("inline-flex items-center gap-1", align === "end" && "flex-row-reverse")}>
          {children}
          {allowsSorting && sortDirection ? (
            sortDirection === "ascending" ? (
              <CaretUp aria-hidden className="size-icon-sm" />
            ) : (
              <CaretDown aria-hidden className="size-icon-sm" />
            )
          ) : null}
        </span>
      )}
    </AriaColumn>
  );
}

export function TableBody<T extends object>({ className, ...props }: Styled<TableBodyProps<T>>) {
  return <AriaTableBody className={cn("data-empty:[&_td]:border-b-0", className)} {...props} />;
}

export function TableRow<T extends object>({ className, ...props }: Styled<RowProps<T>>) {
  return (
    <AriaRow
      className={cn("transition data-hovered:bg-secondary data-selected:bg-tertiary data-pressed:bg-muted", focusRing, className)}
      {...props}
    />
  );
}

export type TableCellProps = Styled<CellProps> & {
  align?: Align;
};

export function TableCell({ align = "start", className, ...props }: TableCellProps) {
  return (
    <AriaCell
      className={cn(
        "border-b border-divider-secondary px-3 py-2.5 align-middle first:pl-4 last:pr-4",
        align === "end" && "text-right tabular-nums",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}
