"use client";

// Table: records in rows, as Slash's table views show them: 56px rows (40px compact) on the
// surface, a caption-medium header with a rule under it, and a row fill on hover. A row with an
// onClick opens something, like a drawer of details; selected marks the one that's open.
//
//   <Table.Root aria-label="Requests">
//     <Table.Header>
//       <Table.HeaderCell>Request</Table.HeaderCell>
//       <Table.HeaderCell align="end">Amount</Table.HeaderCell>
//     </Table.Header>
//     <Table.Body>
//       <Table.Row onClick={() => open(r.id)} selected={r.id === openId}>
//         <Table.Cell>Card for Maya Chen</Table.Cell>
//         <Table.Cell align="end" numeric>$2,000.00</Table.Cell>
//       </Table.Row>
//     </Table.Body>
//   </Table.Root>
//
// Sorting, picking rows and acting on one, with a section header above:
//
//   const { sorted, sort, onSortChange } = useSort(bills, { vendor: (b) => b.vendor, amount: (b) => b.cents });
//   <Table.SectionHeader title="Bills" description="Due this month."><Button>Export</Button></Table.SectionHeader>
//   <Table.Root aria-label="Bills" sort={sort} onSortChange={onSortChange}>
//     <Table.Header>
//       <Table.SelectHeaderCell aria-label="Select all bills" checked={all} indeterminate={some} onCheckedChange={toggleAll} />
//       <Table.HeaderCell sortKey="vendor">Vendor</Table.HeaderCell>
//       <Table.HeaderCell sortKey="amount" align="end">Amount</Table.HeaderCell>
//       <Table.HeaderCell><span className="sr-only">Actions</span></Table.HeaderCell>
//     </Table.Header>
//     <Table.Body>
//       {sorted.map((b) => (
//         <Table.Row key={b.id} onClick={() => open(b.id)} selected={picked.has(b.id)}>
//           <Table.SelectCell aria-label={`Select ${b.vendor}`} checked={picked.has(b.id)} onCheckedChange={() => toggle(b.id)} />
//           <Table.Cell icon={Storefront} subtitle={b.category}>{b.vendor}</Table.Cell>
//           <Table.Cell align="end" numeric>{b.amount}</Table.Cell>
//           <Table.ActionsCell><IconButton size="sm" icon={Trash} label="Delete bill" onClick={() => remove(b.id)} /></Table.ActionsCell>
//         </Table.Row>
//       ))}
//     </Table.Body>
//   </Table.Root>

import { CaretDown, CaretUp, CaretUpDown, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { focusRing, hoverMotion } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";
import { Checkbox, type CheckboxControlProps } from "./checkbox";
import { EmptyState } from "./empty-state";

export const tableStyles = tv({
  slots: {
    scroll: "w-full overflow-x-auto",
    table: "w-full min-w-fit border-collapse bg-surface-neutral",
    headerRow: "border-b border-neutral-normal-default bg-surface-neutral typography-caption-medium text-neutral-normal-default",
    // 24px at the table's edges, as the page header and the table toolbar, so columns line up with them.
    headerCell: "px-4 py-2 text-left whitespace-nowrap first:pl-6 last:pr-6",
    row: "bg-surface-neutral typography-body-regular text-neutral-normal-default transition-colors duration-100 ease-out hover:bg-surface-subtle hover:transition-none",
    // One line per cell, as in Slash's table views; a table wider than its space scrolls sideways.
    cell: "px-4 text-left whitespace-nowrap first:pl-6 last:pr-6",
    // A sortable header's label and caret: a button that fills on hover, its text where the label was.
    sortButton: [
      "-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-xs px-1 py-0.5 hover:bg-interactive-neutral-normal-hover",
      hoverMotion,
      focusRing,
    ],
    sortIcon: "size-icons-sm shrink-0",
    // The box column: as narrow as the box, its gap to the next column the next cell's padding.
    selectCell: "w-px pr-0",
    actionsCell: "w-px text-right",
    actions: "flex items-center justify-end gap-1",
    // A name with an icon or an avatar before it, and a second line under it.
    identity: "flex min-w-0 items-center gap-2",
    identityIcon: "flex size-6 shrink-0 items-center justify-center rounded-sm border border-neutral-normal-default bg-neutral-normal-default text-neutral-subtle-default",
    identityText: "flex min-w-0 flex-col",
    identityName: "truncate typography-body-regular text-neutral-prominent-default",
    identitySubtitle: "truncate typography-caption-regular text-neutral-subtle-default",
    sectionHeader: "flex items-center justify-between gap-4 px-6 py-4",
    sectionText: "flex min-w-0 flex-col gap-0.5",
    sectionTitle: "typography-title-medium text-neutral-prominent-default",
    sectionDescription: "typography-body-regular text-neutral-normal-default",
    sectionActions: "flex shrink-0 items-center gap-2",
  },
  variants: {
    rowHeight: {
      default: { row: "h-14" },
      compact: { row: "h-10" },
    },
    // Spreadsheet-style rules between rows and columns, like an accounting table.
    bordered: {
      true: {
        row: "border-b border-neutral-normal-default",
        cell: "border-r border-neutral-normal-default last:border-r-0",
        headerCell: "border-r border-neutral-normal-default last:border-r-0",
      },
    },
    clickable: {
      true: { row: "cursor-pointer focus-visible:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus" },
    },
    selected: { true: { row: "bg-surface-subtle" } },
    align: {
      start: { cell: "text-left", headerCell: "text-left" },
      end: { cell: "text-right", headerCell: "text-right" },
      center: { cell: "text-center", headerCell: "text-center" },
    },
    // Figures that line up: Slash's number style, in IBM Plex Mono.
    numeric: { true: { cell: "typography-number-medium whitespace-nowrap tabular-nums" } },
    // An unsorted column's caret is quieter than the label; the sorted one's matches it.
    sorted: {
      true: { sortIcon: "text-neutral-normal-default" },
      false: { sortIcon: "text-neutral-subtle-default" },
    },
  },
  defaultVariants: { rowHeight: "default", bordered: false },
});

type TableVariants = VariantProps<typeof tableStyles>;

/** The column a table is sorted by, and which way; null when it isn't sorted. */
export type TableSort = { column: string; direction: "ascending" | "descending" } | null;

type TableContextValue = Pick<TableVariants, "rowHeight" | "bordered"> & {
  sort: TableSort;
  onSort: (column: string) => void;
};
const TableContext = createContext<TableContextValue>({ sort: null, onSort: () => {} });

/** A click on a sortable header: ascending first, then descending, then not sorted. */
const nextSort = (sort: TableSort, column: string): TableSort =>
  sort?.column !== column ? { column, direction: "ascending" } : sort.direction === "ascending" ? { column, direction: "descending" } : null;

export type TableRootProps = ComponentPropsWithoutRef<"table"> &
  Pick<TableVariants, "rowHeight" | "bordered"> & {
    /** The sort, controlled. Pass useSort's `sort` and `onSortChange`. */
    sort?: TableSort;
    /** The sort it starts with, uncontrolled. */
    defaultSort?: TableSort;
    /** Called with the next sort when a sortable header is clicked. */
    onSortChange?: (sort: TableSort) => void;
  };

function Root({ rowHeight, bordered, sort: sortProp, defaultSort = null, onSortChange, className, children, ...props }: TableRootProps) {
  const s = tableStyles({ rowHeight, bordered });
  const [ownSort, setOwnSort] = useState<TableSort>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : ownSort;
  const onSort = (column: string) => {
    const next = nextSort(sort, column);
    setOwnSort(next);
    onSortChange?.(next);
  };
  return (
    <TableContext.Provider value={{ rowHeight, bordered, sort, onSort }}>
      <div className={s.scroll()}>
        <table className={s.table({ className })} {...props}>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

/**
 * Rows in the order a table's sort asks for. Give it each sortable column's value, by the
 * HeaderCell's sortKey; pass `sort` and `onSortChange` to Table.Root, and render `sorted`.
 */
export function useSort<T>(rows: readonly T[], values: Record<string, (row: T) => string | number>, initial: TableSort = null) {
  const [sort, setSort] = useState<TableSort>(initial);
  const value = sort ? values[sort.column] : undefined;
  let sorted: T[] = [...rows];
  if (sort && value) {
    const sign = sort.direction === "ascending" ? 1 : -1;
    sorted = sorted.sort((a, b) => {
      const x = value(a);
      const y = value(b);
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return order * sign;
    });
  }
  return { sorted, sort, onSortChange: setSort };
}

/** The header row. Its children are Table.HeaderCell. */
function Header({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <thead>
      <tr className={tableStyles().headerRow({ className })}>{children}</tr>
    </thead>
  );
}

export type TableHeaderCellProps = ComponentPropsWithoutRef<"th"> & {
  align?: "start" | "end" | "center";
  /** Makes the column sortable, by this key: a click cycles ascending, descending, off. */
  sortKey?: string;
};

function HeaderCell({ align, sortKey, className, children, ...props }: TableHeaderCellProps) {
  const { bordered, sort, onSort } = useContext(TableContext);
  const direction = sortKey && sort?.column === sortKey ? sort.direction : undefined;
  const s = tableStyles({ bordered, align, sorted: Boolean(direction) });
  const Caret = direction === "ascending" ? CaretUp : direction === "descending" ? CaretDown : CaretUpDown;
  return (
    <th scope="col" aria-sort={sortKey ? (direction ?? "none") : undefined} className={s.headerCell({ className })} {...props}>
      {sortKey ? (
        <button type="button" onClick={() => onSort(sortKey)} className={s.sortButton()}>
          {children}
          <Caret aria-hidden className={s.sortIcon()} />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

/** The header's box: picks every row, mixed while some are picked. Needs an aria-label. */
function SelectHeaderCell({ className, ...props }: CheckboxControlProps) {
  const { bordered } = useContext(TableContext);
  return (
    <th scope="col" className={tableStyles({ bordered }).headerCell({ className: tableStyles().selectCell({ className }) })}>
      <Checkbox.Control {...props} />
    </th>
  );
}

function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <tbody className={className}>{children}</tbody>;
}

export type TableRowProps = Omit<ComponentPropsWithoutRef<"tr">, "onClick"> & {
  /** Opens the row's record. Makes the row a target: pointer, Enter and Space, a focus ring. */
  onClick?: () => void;
  /** The row whose record is open, like in a drawer of details. */
  selected?: boolean;
};

function Row({ onClick, selected, className, children, ...props }: TableRowProps) {
  const { rowHeight, bordered } = useContext(TableContext);
  const clickable = Boolean(onClick);
  // Only keys on the row itself: Space on a row's checkbox or Enter on its button is theirs.
  const onKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (onClick && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onClick();
    }
  };
  // A click in a menu or popup opened from the row reaches it through React, from outside it: not a row click.
  const onRowClick = (event: MouseEvent<HTMLTableRowElement>) => {
    if (onClick && event.currentTarget.contains(event.target as Node)) onClick();
  };
  return (
    <tr
      tabIndex={clickable ? 0 : undefined}
      aria-selected={clickable ? Boolean(selected) : undefined}
      data-selected={selected || undefined}
      onClick={clickable ? onRowClick : undefined}
      onKeyDown={clickable ? onKeyDown : undefined}
      className={tableStyles({ rowHeight, bordered, clickable, selected: Boolean(selected) }).row({ className })}
      {...props}
    >
      {children}
    </tr>
  );
}

export type TableCellProps = ComponentPropsWithoutRef<"td"> & {
  align?: "start" | "end" | "center";
  /** An amount or a count: Slash's number style. */
  numeric?: boolean;
  /** A Phosphor icon before the name, in Slash's small box, like a vendor's storefront. */
  icon?: PhosphorIcon;
  /** Something else before the name, like an avatar. Wins over icon. */
  leftSlot?: ReactNode;
  /** A second line under the name, in the subtle color. */
  subtitle?: ReactNode;
};

function Cell({ align, numeric, icon: Icon, leftSlot, subtitle, className, children, ...props }: TableCellProps) {
  const { bordered } = useContext(TableContext);
  const s = tableStyles({ bordered, align, numeric });
  const identity = Boolean(Icon || leftSlot || subtitle);
  return (
    <td className={s.cell({ className })} {...props}>
      {identity ? (
        <div className={s.identity()}>
          {leftSlot ??
            (Icon ? (
              <span className={s.identityIcon()}>
                <Icon aria-hidden className="size-icons-sm" />
              </span>
            ) : null)}
          <div className={s.identityText()}>
            <span className={s.identityName()}>{children}</span>
            {subtitle ? <span className={s.identitySubtitle()}>{subtitle}</span> : null}
          </div>
        </div>
      ) : (
        children
      )}
    </td>
  );
}

/** A row's box, to pick it for an action on several. A click on it never opens the row. Needs an aria-label. */
function SelectCell({ className, ...props }: CheckboxControlProps) {
  const { bordered } = useContext(TableContext);
  return (
    <td onClick={(event) => event.stopPropagation()} className={tableStyles({ bordered }).cell({ className: tableStyles().selectCell({ className }) })}>
      <Checkbox.Control {...props} />
    </td>
  );
}

/** A row's own actions, as small IconButtons at its end. A click in it never opens the row. */
function ActionsCell({ className, children, ...props }: ComponentPropsWithoutRef<"td">) {
  const { bordered } = useContext(TableContext);
  const s = tableStyles({ bordered });
  return (
    <td onClick={(event) => event.stopPropagation()} className={s.cell({ className: s.actionsCell({ className }) })} {...props}>
      <div className={s.actions()}>{children}</div>
    </td>
  );
}

export type TableSectionHeaderProps = Omit<ComponentPropsWithoutRef<"div">, "title"> & {
  /** What the table lists. A heading. */
  title: ReactNode;
  /** A line under the title. */
  description?: ReactNode;
  /** Actions at the end, like a button or a see-all link. */
  children?: ReactNode;
};

/** A title above a table, in the same card: what it lists, a line under it, and actions at the end. */
function SectionHeader({ title, description, className, children, ...props }: TableSectionHeaderProps) {
  const s = tableStyles();
  return (
    <div className={s.sectionHeader({ className })} {...props}>
      <div className={s.sectionText()}>
        <h2 className={s.sectionTitle()}>{title}</h2>
        {description ? <p className={s.sectionDescription()}>{description}</p> : null}
      </div>
      {children ? <div className={s.sectionActions()}>{children}</div> : null}
    </div>
  );
}

/** A row that says there's nothing to show, across every column: Empty state's table row, for
 *  the common case of a title and a line. For an icon or actions, use EmptyState.Root variant="table". */
function Empty({ colSpan, title, description, icon }: { colSpan: number; title: string; description?: string; icon?: PhosphorIcon }) {
  return (
    <EmptyState.Root variant="table" colSpan={colSpan}>
      {icon ? <EmptyState.Icon icon={icon} /> : null}
      <EmptyState.Title>{title}</EmptyState.Title>
      {description ? <EmptyState.Description>{description}</EmptyState.Description> : null}
    </EmptyState.Root>
  );
}

/** Records in rows, as compound parts. */
export const Table = { Root, Header, HeaderCell, SelectHeaderCell, Body, Row, Cell, SelectCell, ActionsCell, Empty, SectionHeader };
