"use client";

// Table: rows of records people scan, sort and open, like canvases or
// members, and reference tables people read, like guidelines or an anatomy.
// Built on React Aria, so rows and cells work with the keyboard and screen
// readers announce sorting and selection.
//
//   Table                  frame, columnDividers, verticalAlign
//   ├─ TableHeader         muted, or visuallyHidden
//   │  └─ TableColumn      align, nowrap, truncate, allowsSorting
//   └─ TableBody
//      └─ TableRow         muted, dashed (the divider above it)
//         └─ TableCell     follows its column's align, nowrap and truncate, or sets its own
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
import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cn } from "../lib/tv";
import { Tooltip } from "./tooltip";

export type { Key, Selection, SortDescriptor } from "react-aria-components";

type Align = "start" | "end";
type Styled<P> = Omit<P, "className"> & { className?: string };

const focusRing = "outline-none data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus";

type ColumnOptions = { align?: Align; nowrap?: boolean; truncate?: boolean };

// What the table and its header say about every column and cell. `columns` holds each column's
// align and nowrap, in order, so a cell can follow its column.
const TableContext = createContext({
  frame: false,
  columnDividers: false,
  verticalAlign: "middle" as "middle" | "baseline",
  columns: [] as ColumnOptions[],
});
const HeaderContext = createContext({ muted: false });

/**
 * Each column's align and nowrap, read from the TableColumns in the table's TableHeader. A cell
 * learns its column's index only as it renders, and React Aria's table state isn't there yet when
 * our cells are set up, so the table reads its header once and hands the options down. Columns
 * built from a function (dynamic columns) can't be read: give their cells align and nowrap.
 */
function columnOptions(children: ReactNode): ColumnOptions[] {
  const header = Children.toArray(children).find((c) => isValidElement(c) && c.type === TableHeader) as
    | ReactElement<{ children?: unknown }>
    | undefined;
  if (!header || typeof header.props.children === "function") return [];
  return Children.toArray(header.props.children as ReactNode)
    .filter((c): c is ReactElement<TableColumnProps> => isValidElement(c) && c.type === TableColumn)
    .map((c) => ({ align: c.props.align, nowrap: c.props.nowrap, truncate: c.props.truncate }));
}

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
    <TableContext.Provider value={{ frame, columnDividers, verticalAlign, columns: columnOptions(props.children as ReactNode) }}>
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
  /** End-align numbers and dates, here and in the column's cells, which then stay on one line. */
  align?: Align;
  /**
   * Keep the column's cells on one line, for values that read badly broken, like ids or emails.
   * On for end-aligned columns, since numbers and dates never wrap; `nowrap={false}` turns it off.
   */
  nowrap?: boolean;
  /**
   * Cut the column's cells to one line with an ellipsis, and show the whole text in a tooltip on
   * hover when it's cut. For plain text people scan, like a summary. The column gives way first
   * when the table narrows, down to the width of its name.
   */
  truncate?: boolean;
};

export function TableColumn({ children, align = "start", nowrap: _nowrap, truncate: _truncate, className, ...props }: TableColumnProps) {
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
  /** The column's, unless set here. */
  align?: Align;
  /** The column's, unless set here. */
  nowrap?: boolean;
  /** The column's, unless set here. */
  truncate?: boolean;
};

export function TableCell({ align, nowrap, truncate, className, children, ...props }: TableCellProps) {
  const { columnDividers, verticalAlign, columns } = useContext(TableContext);
  // A cell follows its column's align, nowrap and truncate unless it sets its own. Numbers and
  // dates (end-aligned) stay whole, so "1h ago" never breaks after "1h".
  const resolve = (columnIndex?: number | null) => {
    const column = columnIndex == null ? undefined : columns[columnIndex];
    const end = (align ?? column?.align) === "end";
    const cut = truncate ?? column?.truncate ?? false;
    const whole = !cut && (nowrap ?? column?.nowrap ?? end);
    return { end, cut, whole };
  };
  return (
    <AriaCell
      className={({ columnIndex }) => {
        const { end, cut, whole } = resolve(columnIndex);
        return cn(
          "border-b border-divider-secondary px-3 py-2.5 first:pl-4 last:pr-4",
          verticalAlign === "baseline" ? "align-baseline" : "align-middle",
          columnDividers && "not-first:border-l",
          end && "text-right tabular-nums",
          whole && "whitespace-nowrap",
          focusRing,
          className,
        );
      }}
      {...props}
    >
      {(values) => {
        const content = typeof children === "function" ? children(values) : children;
        return resolve(values.columnIndex).cut ? <Truncated>{content}</Truncated> : content;
      }}
    </AriaCell>
  );
}

/**
 * Text cut to one line with an ellipsis. Hovering it shows the whole text, only when it's cut.
 * Clamped to a line rather than kept from wrapping, so the column still asks for the text's full
 * width when there's room, and gives way, down to its name's width, when there isn't.
 */
function Truncated({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setCut(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children]);
  // The tooltip's trigger is the outer span; the inner one is measured, since the trigger's own
  // ref belongs to the tooltip.
  return (
    <Tooltip content={children} disabled={!cut}>
      <span className="block">
        <span ref={ref} className="line-clamp-1 wrap-anywhere">
          {children}
        </span>
      </span>
    </Tooltip>
  );
}
