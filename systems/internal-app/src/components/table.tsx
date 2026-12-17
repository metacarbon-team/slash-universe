"use client";

// Table: rows of records people scan, sort and open, like canvases or
// members, and reference tables people read, like guidelines or an anatomy.
//
//   Table                  frame or bare, highlightRows, columnDividers, verticalAlign
//   ├─ TableHeader         muted, or visuallyHidden
//   │  └─ TableColumn      align, nowrap, truncate, allowsSorting
//   └─ TableBody
//      └─ TableRow         muted, dashed (the divider above it)
//         └─ TableCell     follows its column's align, nowrap and truncate, or sets its own;
//                          icon or avatar before its text
//
// Two kinds, from the same parts. A table people pick from, open rows of or
// sort is a React Aria grid: arrow keys move between rows and cells, and
// screen readers announce sorting and selection. A static table, with none
// of those, is a plain table: the keyboard goes straight to any control in
// it, each with its own tab stop, and screen readers hear a table. It looks
// the same either way. A static table can be written out by a server
// component, and its cells still follow their columns.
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
// A reference table, framed, with rows nobody picks (static):
//
//   <Table aria-label="Guidelines" frame verticalAlign="baseline">
//     <TableHeader muted>…</TableHeader>
//     <TableBody>
//       <TableRow>…people's rules…</TableRow>
//       <TableRow muted dashed>…then every agent rule, below them…</TableRow>
//     </TableBody>
//   </Table>
//
// A bare table, no frame or header fill and no padding at its edges, flush with the text around
// it, for a short reference list like tokens:
//
//   <Table aria-label="Backgrounds" bare>…</Table>
//
// Several rows picked at once, for an action on all of them: the table adds a checkbox to the
// start of each row, and one to the header that picks every row.
//
//   <Table aria-label="Canvases" selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}>…</Table>
//
// Rows that open a page are links: an href on each row. Pressing one goes to it, and ⌘ or Ctrl
// with a click opens it in a new tab. Inside a RouterProvider, given the app router's navigate,
// it goes there without reloading the page; without one, the browser loads it. A static table
// has no links, so it ignores href: give it onRowAction instead, or sorting.
//
//   <RouterProvider navigate={(href) => router.push(href)}>…the app…</RouterProvider>
//   <TableRow id={row.id} href={`/canvases/${row.id}`}>…</TableRow>

import { CaretDown, CaretUp, Check, Minus } from "@phosphor-icons/react";
import {
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Collection as AriaCollection,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  type CellProps,
  type ColumnProps,
  type Key,
  type RowProps,
  type TableBodyProps,
  type TableHeaderProps as AriaTableHeaderProps,
  type TableProps as AriaTableProps,
} from "react-aria-components";
import { Children, createContext, Fragment, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ariaFocusRing as focusRing, choiceBox, choiceFill, listIcon } from "../lib/styles";
import { cn } from "../lib/tv";
import { Avatar, type AvatarProps } from "./avatar";
import { Tooltip } from "./tooltip";

export type { Key, Selection, SortDescriptor } from "react-aria-components";
// Row links go through the app's router inside it. See the top of this file.
export { RouterProvider } from "react-aria-components";

type Align = "start" | "end";
type Styled<P> = Omit<P, "className"> & { className?: string };

type ColumnOptions = { align?: Align; nowrap?: boolean; truncate?: boolean; isRowHeader?: boolean };

// What the table and its header say about every column and cell. `columns` holds each column's
// options, in order, so a cell can follow its column; `isStatic` picks the plain table.
//
// Each column puts its own options in `columns`, through `setColumn`, as it renders. The table
// starts the list empty each time it renders, and its header renders before its body, so every
// column is in it by the time a cell reads it. Nothing here compares element types: a table written
// out by a server component gets its parts as client references, which never equal the components
// themselves. Columns built from a function (dynamic columns) don't know their place: give their
// cells align, nowrap and truncate.
//
// `checkboxes` puts a checkbox column first, which isn't in `columns`: a cell's column is one
// further along than React Aria counts.
const TableContext = createContext({
  frame: false,
  bare: false,
  highlightRows: false,
  columnDividers: false,
  verticalAlign: "middle" as "middle" | "baseline",
  columns: [] as ColumnOptions[],
  setColumn: (() => {}) as (index: number, options: ColumnOptions) => void,
  isStatic: false,
  checkboxes: false,
});
const HeaderContext = createContext({ muted: false });
// The header tells each column where it sits, and a static row each of its cells, since React
// Aria's table state isn't there yet when they render, and a static table has none.
const ColumnIndexContext = createContext<number | null>(null);
const CellIndexContext = createContext<number | null>(null);

/** Each child, told its index through `context`. Keys carry over, so React still tells them apart. */
function withIndex(children: ReactNode, context: typeof ColumnIndexContext) {
  return Children.toArray(children).map((child, i) => (
    <context.Provider key={isValidElement(child) && child.key != null ? child.key : i} value={i}>
      {child}
    </context.Provider>
  ));
}

export type TableProps = Styled<AriaTableProps> & {
  /**
   * A frame around it, the same surface as the canvas playground, for a reference table that sits
   * among other content, like guidelines. A table of records sits straight on the panel. Wider
   * than its space, the table scrolls sideways inside the frame, like a spec tree.
   */
  frame?: boolean;
  /**
   * No frame, no header fill, and no padding at the table's left and right edges, so it lines up
   * with the text around it. Rows keep their padding and dividers, columns their gap, and the last
   * row has no line under it. For a short reference list among other content, like tokens beside
   * their samples. Instead of a frame.
   */
  bare?: boolean;
  /**
   * A static table's rows take a secondary fill on hover, so the eye can follow a row across its
   * columns, like a token's sample, value and use. Only a highlight: nothing opens, and the rows
   * stay static. Rows that open or can be picked already hover.
   */
  highlightRows?: boolean;
  /** Lines between columns, for values people compare across them, like a token in each theme. */
  columnDividers?: boolean;
  /** Cells line up on their first line of text, for rows that wrap. Middle by default, for one-line rows. */
  verticalAlign?: "middle" | "baseline";
};

export function Table({
  frame: framed = false,
  bare = false,
  highlightRows = false,
  columnDividers = false,
  verticalAlign = "middle",
  className,
  ...props
}: TableProps) {
  // A bare table has no frame, even if one is asked for.
  const frame = framed && !bare;
  // Nothing to pick, open, sort or drag: a plain table, not a grid.
  const isStatic =
    (!props.selectionMode || props.selectionMode === "none") && !props.onRowAction && !props.sortDescriptor && !props.onSortChange && !props.dragAndDropHooks;
  // Several rows picked at once: a checkbox for each. With selectionBehavior="replace", modifier
  // keys pick several instead, as in a file list, and there are none.
  const checkboxes = props.selectionMode === "multiple" && props.selectionBehavior !== "replace";
  const classes = cn(
    // Relative, so a visually hidden header stays inside the table.
    "relative w-full border-separate border-spacing-0 text-label-14 text-primary",
    // A dashed row's divider is the bottom of the row before it, a step darker than the solid
    // ones, since half of it is gaps.
    "[&_tr:has(+tr[data-dashed])>*]:border-dashed [&_tr:has(+tr[data-dashed])>*]:border-b-secondary",
    // In a frame, the frame is the last line. A bare table ends with its last row, in the text around it.
    (frame || bare) && "[&_tbody>tr:last-child>*]:border-b-0",
    !frame && className,
  );
  // Empty until the header's columns render and fill it in. New on every render, so a column that
  // goes away leaves nothing behind.
  const columns: ColumnOptions[] = [];
  const setColumn = (index: number, options: ColumnOptions) => {
    columns[index] = options;
  };
  const table = (
    <TableContext.Provider value={{ frame, bare, highlightRows, columnDividers, verticalAlign, columns, setColumn, isStatic, checkboxes }}>
      {isStatic ? (
        <table
          aria-label={props["aria-label"]}
          aria-labelledby={props["aria-labelledby"]}
          aria-describedby={props["aria-describedby"]}
          data-static
          className={classes}
        >
          {props.children as ReactNode}
        </table>
      ) : (
        <AriaTable className={classes} {...props} />
      )}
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

// Comes before TableBody, as in HTML: its columns fill in the options their cells follow.
export function TableHeader<T extends object>({ muted = false, visuallyHidden = false, className, children, ...props }: TableHeaderProps<T>) {
  const { isStatic, checkboxes } = useContext(TableContext);
  const classes = cn("text-left", visuallyHidden && "sr-only", className);
  const columns = typeof children === "function" ? null : withIndex(children, ColumnIndexContext);
  // With checkboxes, the checkbox column comes first; columns from a function follow it as a collection.
  const { columns: items, dependencies, ...rest } = props;
  return (
    <HeaderContext.Provider value={{ muted }}>
      {isStatic ? (
        <thead className={classes}>
          <tr>{columns}</tr>
        </thead>
      ) : checkboxes ? (
        <AriaTableHeader className={classes} {...rest}>
          <TableColumn className={selectionClasses}>
            <SelectionCheckbox />
          </TableColumn>
          {columns ?? (
            <AriaCollection items={items} dependencies={dependencies}>
              {children}
            </AriaCollection>
          )}
        </AriaTableHeader>
      ) : (
        <AriaTableHeader className={classes} {...props}>
          {columns ?? children}
        </AriaTableHeader>
      )}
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

export function TableColumn({ children, align = "start", nowrap, truncate, className, ...props }: TableColumnProps) {
  const { frame, bare, columnDividers, isStatic, setColumn } = useContext(TableContext);
  const { muted } = useContext(HeaderContext);
  const index = useContext(ColumnIndexContext);
  // Tell the table this column's options, for its cells, which render after it.
  if (index != null) setColumn(index, { align, nowrap, truncate, isRowHeader: props.isRowHeader });
  const classes = cn(
    // Column names stay on one line; a narrow table scrolls (framed) before they'd break.
    "border-divider-primary whitespace-nowrap text-tertiary",
    // Bare: no fill, and no padding at its edges, so it's flush with the text around it.
    "border-b px-3 py-2",
    bare ? "first:pl-0 last:pr-0" : "first:pl-4 last:pr-4",
    // Records stick their header to the top of the panel; a framed or bare table is short and doesn't.
    !frame && !bare && "sticky top-0 z-10",
    muted ? "text-label-12-medium" : "text-label-12",
    !bare && (muted ? "bg-secondary" : "bg-primary"),
    columnDividers && "not-first:border-l not-first:border-l-divider-secondary",
    "data-allows-sorting:hover:text-primary data-sort-direction:text-primary",
    align === "end" && "text-right",
    focusRing,
    className,
  );
  const name = (sort?: ReactNode) => (
    <span className={cn("inline-flex items-center gap-1", align === "end" && "flex-row-reverse")}>
      {children}
      {sort}
    </span>
  );
  if (isStatic) {
    return (
      <th scope="col" className={classes}>
        {name()}
      </th>
    );
  }
  return (
    <AriaColumn className={classes} {...props}>
      {({ allowsSorting, sortDirection }) =>
        name(
          allowsSorting && sortDirection ? (
            sortDirection === "ascending" ? (
              <CaretUp aria-hidden className="size-icon-sm" />
            ) : (
              <CaretDown aria-hidden className="size-icon-sm" />
            )
          ) : null,
        )
      }
    </AriaColumn>
  );
}

type EmptyStateProps<T extends object> = Parameters<NonNullable<TableBodyProps<T>["renderEmptyState"]>>[0];

export function TableBody<T extends object>({ className, ...props }: Styled<TableBodyProps<T>>) {
  const { isStatic, columns } = useContext(TableContext);
  const classes = cn("data-empty:[&_td]:border-b-0", className);
  if (!isStatic) return <AriaTableBody className={classes} {...props} />;

  // Static: rows from `items` and a function, or written out; the empty state across every column.
  const { items, children, renderEmptyState } = props;
  const rows =
    items && typeof children === "function"
      ? [...items].map((item, i) => {
          const { id, key } = item as { id?: Key; key?: Key };
          return <Fragment key={id ?? key ?? i}>{children(item)}</Fragment>;
        })
      : Children.toArray(children as ReactNode);
  const empty = rows.length === 0;
  return (
    <tbody data-empty={empty || undefined} className={classes}>
      {empty && renderEmptyState ? (
        <tr>
          <td colSpan={Math.max(columns.length, 1)}>{renderEmptyState({ isEmpty: true } as EmptyStateProps<T>)}</td>
        </tr>
      ) : (
        rows
      )}
    </tbody>
  );
}

export type TableRowProps<T extends object> = Styled<RowProps<T>> & {
  /** A quieter row: secondary fill and text, like an agent's rule below people's. */
  muted?: boolean;
  /** Dashes the divider above it, marking a group that reads apart from the rows above, like the agent rules. */
  dashed?: boolean;
};

// Rows only hover, press and select when the table has selection or row actions. Without them
// they're static: nothing to pick, and their text can be selected and copied. A static table can
// still highlight the row under the pointer (highlightRows), as a guide for the eye.
export function TableRow<T extends object>({ muted = false, dashed = false, className, ...props }: TableRowProps<T>) {
  const { isStatic, highlightRows, checkboxes } = useContext(TableContext);
  const classes = cn(
    "transition data-hovered:bg-secondary data-selected:bg-tertiary data-pressed:bg-muted",
    isStatic && highlightRows && "hover:bg-secondary",
    muted && "bg-secondary text-secondary data-hovered:bg-tertiary",
    muted && isStatic && highlightRows && "hover:bg-tertiary",
    focusRing,
    className,
  );
  if (checkboxes) {
    // The row's checkbox first, then its cells; cells from a function follow as a collection.
    const { children, columns, dependencies, ...rest } = props;
    return (
      <AriaRow data-dashed={dashed || undefined} className={classes} {...rest}>
        <TableCell className={selectionClasses}>
          <SelectionCheckbox />
        </TableCell>
        {typeof children === "function" ? (
          <AriaCollection items={columns} dependencies={dependencies}>
            {children}
          </AriaCollection>
        ) : (
          children
        )}
      </AriaRow>
    );
  }
  if (!isStatic) return <AriaRow data-dashed={dashed || undefined} className={classes} {...props} />;
  return (
    <tr data-dashed={dashed || undefined} data-key={props.id} className={classes}>
      {typeof props.children === "function" ? null : withIndex(props.children, CellIndexContext)}
    </tr>
  );
}

export type TableCellProps = Styled<CellProps> & {
  /** The column's, unless set here. */
  align?: Align;
  /** The column's, unless set here. */
  nowrap?: boolean;
  /** The column's, unless set here. */
  truncate?: boolean;
  /** A 16px icon before the text. It stays whole while the text is cut or wraps. */
  icon?: ReactNode;
  /**
   * A 20px avatar before the text, like a person's or a canvas's tile. It takes the place of the
   * icon, stays whole while the text is cut or wraps, and is hidden from screen readers: the text
   * names it.
   */
  avatar?: Omit<AvatarProps, "size" | "className">;
  /**
   * Quiet text beside the cell's text, on its first line: the same size, regular and tertiary, like
   * a ticket's id after its title. It stays whole while the text before it is cut.
   */
  caption?: ReactNode;
  /**
   * A second line under the text, regular and secondary, like a canvas's description under its
   * title. Cut to one line, its whole text in a tooltip, when the column truncates. With a
   * description, an avatar grows to 32px and a square one sits on a tile.
   */
  description?: ReactNode;
};

export function TableCell({ align, nowrap, truncate, icon, avatar, caption, description, className, children, ...props }: TableCellProps) {
  const { bare, columnDividers, verticalAlign, columns, isStatic, checkboxes } = useContext(TableContext);
  const staticIndex = useContext(CellIndexContext);
  // A cell follows its column's align, nowrap and truncate unless it sets its own. Numbers and
  // dates (end-aligned) stay whole, so "1h ago" never breaks after "1h". React Aria counts the
  // checkbox column; `columns` doesn't.
  const resolve = (columnIndex?: number | null) => {
    const column = columnIndex == null ? undefined : columns[columnIndex - (checkboxes ? 1 : 0)];
    const end = (align ?? column?.align) === "end";
    const cut = truncate ?? column?.truncate ?? false;
    const whole = !cut && (nowrap ?? column?.nowrap ?? end);
    return { end, cut, whole, isRowHeader: Boolean(column?.isRowHeader) };
  };
  const classes = (columnIndex?: number | null) => {
    // A static row header is a th; styles.css has it read like the other cells, not bold and centred.
    const { end, whole } = resolve(columnIndex);
    return cn(
      "border-b border-divider-secondary px-3 py-2.5",
      // Bare: no padding at the table's edges; columns keep their gap.
      bare ? "first:pl-0 last:pr-0" : "first:pl-4 last:pr-4",
      verticalAlign === "baseline" ? "align-baseline" : "align-middle",
      columnDividers && "not-first:border-l",
      end && "text-right tabular-nums",
      whole && "whitespace-nowrap",
      focusRing,
      className,
    );
  };
  const twoLines = description != null && description !== "";
  // Two lines take a 32px avatar, a square one on a muted tile, so it sits as tall as the text.
  const lead = avatar ? (
    <span aria-hidden className="flex shrink-0">
      <Avatar size={twoLines ? "md" : "sm"} {...avatar} />
    </span>
  ) : icon ? (
    <span className={listIcon}>{icon}</span>
  ) : null;
  // The text, cut to a line when its column truncates; then its caption beside it, and its
  // description under them. With an icon or avatar, the two sit in a row and only the text gives
  // way, so the lead stays whole and the text can still be cut.
  const fill = (content: ReactNode, columnIndex?: number | null) => {
    const { cut, end } = resolve(columnIndex);
    const main = cut ? <Truncated>{content}</Truncated> : content;
    const first =
      caption != null && caption !== "" ? (
        <span className={cn("flex min-w-0 items-baseline gap-1.5", end && "justify-end")}>
          <span className="min-w-0">{main}</span>
          <span className="shrink-0 text-label-14 whitespace-nowrap text-tertiary">{caption}</span>
        </span>
      ) : (
        main
      );
    const text = twoLines ? (
      <span className="flex min-w-0 flex-col">
        {first}
        <span className="text-label-14 text-tertiary">{cut ? <Truncated>{description}</Truncated> : description}</span>
      </span>
    ) : (
      first
    );
    if (!lead) return text;
    return (
      <span className={cn("flex gap-2", twoLines && "gap-3", verticalAlign === "baseline" ? "items-start" : "items-center", end && "justify-end")}>
        {lead}
        <span className="min-w-0">{text}</span>
      </span>
    );
  };

  if (isStatic) {
    const content = fill(typeof children === "function" ? null : children, staticIndex);
    return resolve(staticIndex).isRowHeader ? (
      <th scope="row" colSpan={props.colSpan} className={classes(staticIndex)}>
        {content}
      </th>
    ) : (
      <td colSpan={props.colSpan} className={classes(staticIndex)}>
        {content}
      </td>
    );
  }
  return (
    <AriaCell className={({ columnIndex }) => classes(columnIndex)} {...props}>
      {(values) => fill(typeof children === "function" ? children(values) : children, values.columnIndex)}
    </AriaCell>
  );
}

// The checkbox column: as narrow as its checkbox, 16px from the next column, like the table's edge.
const selectionClasses = "w-px pr-1";

/**
 * The checkbox a row is picked with. In the header it picks every row, and shows a dash while only
 * some are picked. React Aria wires it to the table through its slot.
 */
function SelectionCheckbox() {
  return (
    <AriaCheckbox slot="selection" className="group/choice flex cursor-default items-center outline-none">
      {({ isSelected, isIndeterminate, isDisabled }) => (
        <span
          data-disabled={isDisabled || undefined}
          className={cn(
            choiceBox,
            "mt-0 rounded-xs",
            // Its input is hidden, so the box shows the ring.
            "group-data-focus-visible/choice:outline-2 group-data-focus-visible/choice:outline-offset-2 group-data-focus-visible/choice:outline-solid group-data-focus-visible/choice:outline-focus",
          )}
        >
          {isSelected || isIndeterminate ? (
            <span data-disabled={isDisabled || undefined} className={cn(choiceFill, "rounded-xs [&>svg]:size-icon-sm")}>
              {isIndeterminate ? <Minus weight="bold" /> : <Check weight="bold" />}
            </span>
          ) : null}
        </span>
      )}
    </AriaCheckbox>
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
