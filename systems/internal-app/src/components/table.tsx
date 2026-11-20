"use client";

// Table: rows of records people scan, sort and open, like canvases or
// members, and reference tables people read, like guidelines or an anatomy.
// Built on React Aria, so rows and cells work with the keyboard and screen
// readers announce sorting and selection.
//
//   Table                  frame, columnDividers, verticalAlign
//   ├─ TableHeader         muted, or visuallyHidden
//   │  └─ TableColumn      align, allowsSorting
//   └─ TableBody
//      └─ TableRow         muted, dashed (the divider above it)
//         └─ TableCell     align
//
// Records, sitting straight on the panel:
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
//
// A reference table, framed, with rows nobody picks:
//
//   <Table aria-label="Guidelines" frame verticalAlign="baseline">
//     <TableHeader muted>…</TableHeader>
//     <TableBody>
//       <TableRow>…people's rules…</TableRow>
//       <TableRow muted dashed>…then every agent rule, below them…</TableRow>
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
  type TableHeaderProps as AriaTableHeaderProps,
  type TableProps as AriaTableProps,
} from "react-aria-components";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "../lib/tv";

export type { Key, Selection, SortDescriptor } from "react-aria-components";

type Align = "start" | "end";
type Styled<P> = Omit<P, "className"> & { className?: string };

const focusRing = "outline-none data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus";

// What the table and its header say about every column and cell.
const TableContext = createContext({ frame: false, columnDividers: false, verticalAlign: "middle" as "middle" | "baseline" });
const HeaderContext = createContext({ muted: false });

export type TableProps = Styled<AriaTableProps> & {
  /**
   * A frame around it, the same surface as the canvas playground, for a reference table that sits
   * among other content, like guidelines. A table of records sits straight on the panel. Wider
   * than its space, the table scrolls sideways inside the frame, like a spec tree.
   */
  frame?: boolean;
  /** Lines between columns, for values people compare across them, like a token in each theme. */
  columnDividers?: boolean;
  /** Cells line up on their first line of text, for rows that wrap. Middle by default, for one-line rows. */
  verticalAlign?: "middle" | "baseline";
};

export function Table({ frame = false, columnDividers = false, verticalAlign = "middle", className, ...props }: TableProps) {
  const table = (
    <TableContext.Provider value={{ frame, columnDividers, verticalAlign }}>
      <AriaTable
        className={cn(
          // Relative, so a visually hidden header stays inside the table.
          "relative w-full border-separate border-spacing-0 text-label-14 text-primary",
          // A dashed row's divider is the bottom of the row before it, a step darker than the solid
          // ones, since half of it is gaps.
          "[&_tr:has(+tr[data-dashed])>td]:border-dashed [&_tr:has(+tr[data-dashed])>td]:border-b-secondary",
          // In a frame, the frame is the last line.
          frame && "[&_tbody>tr:last-child>td]:border-b-0",
          !frame && className,
        )}
        {...props}
      />
    </TableContext.Provider>
  );
  // The frame scrolls sideways when the table is wider than it, so no column is cut off; its
  // rounded corners still clip the header's fill.
  return frame ? <div className={cn("overflow-x-auto rounded-md bg-primary material-small", className)}>{table}</div> : table;
}

export type TableHeaderProps<T extends object> = Styled<AriaTableHeaderProps<T>> & {
  /** A secondary fill and medium column names, for a framed reference table. */
  muted?: boolean;
  /** Screen readers still hear the column names, but they don't show, like an anatomy's. */
  visuallyHidden?: boolean;
};

export function TableHeader<T extends object>({ muted = false, visuallyHidden = false, className, ...props }: TableHeaderProps<T>) {
  return (
    <HeaderContext.Provider value={{ muted }}>
      <AriaTableHeader className={cn("text-left", visuallyHidden && "sr-only", className)} {...props} />
    </HeaderContext.Provider>
  );
}

export type TableColumnProps = Styled<Omit<ColumnProps, "children">> & {
  children: ReactNode;
  /** End-align numbers and dates, here and in their cells, which then stay on one line. */
  align?: Align;
};

export function TableColumn({ children, align = "start", className, ...props }: TableColumnProps) {
  const { frame, columnDividers } = useContext(TableContext);
  const { muted } = useContext(HeaderContext);
  return (
    <AriaColumn
      className={cn(
        // Column names stay on one line; a narrow table scrolls (framed) before they'd break.
        "border-b border-divider-primary px-3 py-2 whitespace-nowrap text-tertiary first:pl-4 last:pr-4",
        // Records stick their header to the top of the panel; a framed table is short and keeps it in the frame.
        !frame && "sticky top-0 z-10",
        muted ? "bg-secondary text-label-12-medium" : "bg-primary text-label-12",
        columnDividers && "not-first:border-l not-first:border-l-divider-secondary",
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

export type TableRowProps<T extends object> = Styled<RowProps<T>> & {
  /** A quieter row: secondary fill and text, like an agent's rule below people's. */
  muted?: boolean;
  /** Dashes the divider above it, marking a group that reads apart from the rows above, like the agent rules. */
  dashed?: boolean;
};

// Rows only hover, press and select when the table has selection or row actions. Without them
// they're static: nothing to pick, and their text can be selected and copied.
export function TableRow<T extends object>({ muted = false, dashed = false, className, ...props }: TableRowProps<T>) {
  return (
    <AriaRow
      data-dashed={dashed || undefined}
      className={cn(
        "transition data-hovered:bg-secondary data-selected:bg-tertiary data-pressed:bg-muted",
        muted && "bg-secondary text-secondary data-hovered:bg-tertiary",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export type TableCellProps = Styled<CellProps> & {
  align?: Align;
};

export function TableCell({ align = "start", className, ...props }: TableCellProps) {
  const { columnDividers, verticalAlign } = useContext(TableContext);
  return (
    <AriaCell
      className={cn(
        "border-b border-divider-secondary px-3 py-2.5 first:pl-4 last:pr-4",
        verticalAlign === "baseline" ? "align-baseline" : "align-middle",
        columnDividers && "not-first:border-l",
        // Numbers and dates stay whole: "1h ago" never breaks after "1h".
        align === "end" && "text-right tabular-nums whitespace-nowrap",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}
