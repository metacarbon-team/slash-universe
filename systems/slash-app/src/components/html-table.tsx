"use client";

// The plain HTML table under Table and Spreadsheet: the styles, the sort, the pinned columns and the
// cell values they share, and the <table> parts Spreadsheet builds on. Not exported from the system:
// screens use Table (React Aria, virtualized when long) or Spreadsheet.

import { type Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { focusRing, hoverMotion } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";
import { Avatar, type AvatarProps } from "./avatar";
import { Checkbox, type CheckboxControlProps } from "./checkbox";
import { CryptoIcon, type CryptoIconName } from "./crypto-icon";
import { EmptyState } from "./empty-state";
import { EntityIcon, type EntityIconProps } from "./entity-icon";

// A pinned cell stays put as the table scrolls, over the cells that pass under it, in its row's
// color; the last pinned on the left and the first pinned on the right draw a rule on their inner edge.
const pinned = [
  "data-pin:sticky data-pin:z-10 data-pin:bg-inherit",
  "data-[pin-edge=start]:shadow-[inset_-1px_0_0_var(--border-color-neutral-normal-default)]",
  "data-[pin-edge=end]:shadow-[inset_1px_0_0_var(--border-color-neutral-normal-default)]",
];

export const tableStyles = tv({
  slots: {
    // Out to its container's edges by the container's --inset-x, its edge columns keeping that much inside.
    scroll: "overflow-x-auto mx-[calc(var(--bleed-x,0px)*-1)] w-[calc(100%+2*var(--bleed-x,0px))]",
    table: "w-full min-w-fit border-collapse bg-surface-neutral",
    headerRow: "group/row border-b border-neutral-normal-default bg-surface-neutral typography-caption-medium text-neutral-normal-default",
    // 24px at the table's edges, as the page header and the table toolbar, so columns line up with them.
    // After a box that shows on hover, the first column keeps the 24px: the box sits in it.
    headerCell: [
      "px-4 py-2 text-left whitespace-nowrap first:pl-[var(--inset-x,1.5rem)] last:pr-[var(--inset-x,1.5rem)] [[data-select-cell=hover]+&]:pl-[var(--inset-x,1.5rem)]",
      pinned,
    ],
    row: "group/row bg-surface-neutral typography-body-regular text-neutral-normal-default transition-colors duration-100 ease-out hover:bg-surface-subtle hover:transition-none",
    // One line per cell: what doesn't fit is cut with an ellipsis. Every icon is 14px.
    cell: [
      "px-4 text-left whitespace-nowrap first:pl-[var(--inset-x,1.5rem)] last:pr-[var(--inset-x,1.5rem)] [[data-select-cell=hover]+&]:pl-[var(--inset-x,1.5rem)]",
      pinned,
    ],
    // An icon before a value is 14px, as in the name cell's box, and 6px from the text.
    content: "max-w-80 truncate [&>svg]:me-1.5 [&>svg]:inline [&>svg]:size-icons-md [&>svg]:align-[-3px]",
    // A cell that does something: its fill is drawn 8px around the value, behind it, so nothing moves.
    cellAction: [
      "relative isolate inline-flex max-w-80 cursor-pointer items-center gap-1.5 text-start outline-none",
      "before:absolute before:-inset-x-2 before:-inset-y-1 before:-z-10 before:rounded-sm before:transition-colors before:duration-100 before:ease-out",
      "hover:before:bg-interactive-neutral-normal-hover hover:before:transition-none active:before:bg-interactive-neutral-prominent-hover",
      "focus-visible:before:outline-2 focus-visible:before:outline-offset-1 focus-visible:before:outline-focus",
    ],
    cellActionText: "min-w-0 truncate [&>svg]:me-1.5 [&>svg]:inline [&>svg]:size-icons-md [&>svg]:align-[-3px]",
    // A sortable header's label and caret: a button that fills on hover, its text where the label was.
    sortButton: [
      "-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-xs px-1 py-0.5 hover:bg-interactive-neutral-normal-hover",
      hoverMotion,
      focusRing,
    ],
    sortIcon: "size-icons-md shrink-0",
    headerWrap: "line-clamp-2 whitespace-normal",
    selectCell: "",
    selectBox: "",
    // A 32px IconButton draws its 16px icon 8px in, so 16px here leaves the icon 24px from the edge, like text.
    actionsCell: "w-px pr-4 text-right last:pr-4",
    actions: "flex items-center justify-end gap-1",
    // A name with an icon or an avatar before it, and a second line under it.
    identity: "flex max-w-80 min-w-0 items-center",
    leadEntity: "shrink-0",
    leadCrypto: "shrink-0",
    leadIcon: "shrink-0",
    // Every visual before a name takes the same slot, centered in it, so visuals and names line up whatever is before them.
    leadSlot: "flex shrink-0 items-center",
    identityText: "flex min-w-0 flex-col",
    identityLine: "flex min-w-0 gap-1",
    identityName: "truncate typography-body-regular text-neutral-prominent-default",
    // A card's or an account's last four after its name, like Design team · 4021: never cut.
    last4: "shrink-0 typography-body-regular text-neutral-subtle-default",
    identitySubtitle: "truncate typography-caption-regular text-neutral-subtle-default",
    sectionHeader: "flex items-center justify-between gap-4 px-[var(--inset-x,1.5rem)] py-4",
    sectionText: "flex min-w-0 flex-col gap-0.5",
    sectionTitle: "typography-title-medium text-neutral-prominent-default",
    sectionDescription: "typography-body-regular text-neutral-normal-default",
    sectionActions: "flex shrink-0 items-center gap-2",
  },
  variants: {
    // Single: every cell one line. Double: room for a cell with a second line, like a name over its category.
    lines: {
      single: { row: "h-10", identity: "gap-2", leadEntity: "size-icons-md", leadCrypto: "size-icons-md", leadIcon: "size-icons-md", leadSlot: "size-icons-md" },
      // At the large size an Avatar is 32px; an icon, a card or a mark, drawn without a tile, 20px.
      double: { row: "h-14", identity: "gap-3", leadEntity: "size-icons-lg", leadCrypto: "size-icons-lg", leadIcon: "size-icons-lg", leadSlot: "size-icons-lg" },
    },
    // Hover: no column of its own; the box sits in the 24px before the first column and shows on the
    // row's hover, when it's picked, and on every row once any is. Always: a column of boxes, all shown.
    selection: {
      hover: {
        selectCell: "relative w-0 border-r-0 p-0 first:pl-0 last:pr-0 data-pin:z-20",
        selectBox: [
          "absolute top-1/2 left-1 z-20 flex -translate-y-1/2 opacity-0 transition-opacity duration-100 ease-out",
          "group-hover/row:opacity-100 focus-within:opacity-100 has-data-checked:opacity-100 has-data-indeterminate:opacity-100",
          "in-[table:has(tbody_[data-checked])]:opacity-100",
        ],
      },
      // The box column draws no rule after it, so the boxes read as part of the first column.
      always: { selectCell: "w-px border-r-0 pr-0", selectBox: "flex" },
    },
    // Spreadsheet-style rules between rows and columns, like an accounting table.
    bordered: {
      true: {
        row: "border-b border-neutral-normal-default",
        // A pinned edge's rule is the only line there: the cell on either side of it draws none, or the two
        // would sit side by side, a 2px line, when the table is scrolled to that end.
        cell: "border-r border-neutral-normal-default last:border-r-0 data-[pin-edge=start]:border-r-0 data-before-pin-end:border-r-0",
        headerCell: "border-r border-neutral-normal-default last:border-r-0 data-[pin-edge=start]:border-r-0 data-before-pin-end:border-r-0",
      },
    },
    clickable: {
      true: { row: "cursor-pointer focus-visible:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus" },
    },
    selected: { true: { row: "bg-surface-subtle" } },
    align: {
      start: { cell: "text-left", headerCell: "text-left" },
      end: { cell: "text-right", headerCell: "text-right", identity: "ms-auto", content: "ms-auto" },
      center: { cell: "text-center", headerCell: "text-center", identity: "mx-auto", content: "mx-auto" },
    },
    // Figures that line up: Slash's number style, in IBM Plex Mono.
    // Amounts are body text like every other value, with tabular figures so a column of them lines up.
    numeric: { true: { cell: "tabular-nums" } },
  },
  defaultVariants: { lines: "double", selection: "hover", bordered: false },
});

export type TableVariants = VariantProps<typeof tableStyles>;

/** The column a table is sorted by, and which way; null when it isn't sorted. */
export type TableSort = { column: string; direction: "ascending" | "descending" } | null;

type TableContextValue = Pick<TableVariants, "lines" | "selection" | "bordered"> & {
  sort: TableSort;
  onSort: (column: string) => void;
};
const TableContext = createContext<TableContextValue>({ sort: null, onSort: () => {} });

/** A click on a sortable header: ascending first, then descending, then not sorted. */
export const nextSort = (sort: TableSort, column: string): TableSort =>
  sort?.column !== column ? { column, direction: "ascending" } : sort.direction === "ascending" ? { column, direction: "descending" } : null;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Pins columns by their header: each pinned cell gets its offset from the table's edge, the widths of
 * the pinned columns before it, and the innermost pinned cell on each side gets the rule. A box column
 * right before a column pinned on the left is pinned with it.
 */
export function usePinnedColumns(table: HTMLTableElement | null) {
  useIsomorphicLayoutEffect(() => {
    if (!table) return;
    const layout = () => {
      const header = table.tHead?.rows[0];
      if (!header) return;
      const headers = [...header.cells];
      const pins = headers.map((cell) => cell.dataset.pin as "start" | "end" | undefined);
      headers.forEach((cell, i) => {
        if (cell.dataset.selectCell && pins[i + 1] === "start") pins[i] = "start";
      });
      const offsets = new Map<number, number>();
      const edges = new Map<number, "start" | "end">();
      let left = 0;
      headers.forEach((cell, i) => {
        if (pins[i] !== "start") return;
        offsets.set(i, left);
        left += cell.offsetWidth;
      });
      let right = 0;
      for (let i = headers.length - 1; i >= 0; i--) {
        if (pins[i] !== "end") continue;
        offsets.set(i, right);
        right += headers[i]!.offsetWidth;
      }
      // Scrolling something into view stops short of the pinned columns, not under them.
      const scroller = table.parentElement;
      if (scroller) {
        scroller.style.scrollPaddingLeft = `${left}px`;
        scroller.style.scrollPaddingRight = `${right}px`;
      }
      const lastStart = pins.lastIndexOf("start");
      const firstEnd = pins.indexOf("end");
      if (lastStart >= 0) edges.set(lastStart, "start");
      if (firstEnd >= 0) edges.set(firstEnd, "end");
      for (const row of table.rows) {
        let column = 0;
        for (const cell of row.cells) {
          const pin = cell.colSpan === 1 ? pins[column] : undefined;
          if (cell.colSpan === 1 && firstEnd > 0 && column === firstEnd - 1 && !pin) cell.dataset.beforePinEnd = "";
          else delete cell.dataset.beforePinEnd;
          if (pin) {
            cell.dataset.pin = pin;
            cell.style.left = pin === "start" ? `${offsets.get(column)}px` : "";
            cell.style.right = pin === "end" ? `${offsets.get(column)}px` : "";
            if (edges.get(column)) cell.dataset.pinEdge = edges.get(column);
            else delete cell.dataset.pinEdge;
          } else if (cell.dataset.pin) {
            delete cell.dataset.pin;
            delete cell.dataset.pinEdge;
            cell.style.left = "";
            cell.style.right = "";
          }
          column += cell.colSpan;
        }
      }
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(table);
    // A resized column can change its header cell's width without the table's.
    for (const cell of table.querySelectorAll("thead th")) observer.observe(cell);
    return () => observer.disconnect();
  });
}

export type TableRootProps = ComponentPropsWithoutRef<"table"> &
  Pick<TableVariants, "lines" | "selection" | "bordered"> & {
    /** The sort, controlled. Pass useSort's `sort` and `onSortChange`. */
    sort?: TableSort;
    /** The sort it starts with, uncontrolled. */
    defaultSort?: TableSort;
    /** Called with the next sort when a sortable header is clicked. */
    onSortChange?: (sort: TableSort) => void;
  };

function Root({ lines, selection, bordered, sort: sortProp, defaultSort = null, onSortChange, className, children, ...props }: TableRootProps) {
  const s = tableStyles({ lines, bordered });
  const [table, setTable] = useState<HTMLTableElement | null>(null);
  const [ownSort, setOwnSort] = useState<TableSort>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : ownSort;
  const onSort = (column: string) => {
    const next = nextSort(sort, column);
    setOwnSort(next);
    onSortChange?.(next);
  };
  usePinnedColumns(table);
  return (
    <TableContext.Provider value={{ lines, selection, bordered, sort, onSort }}>
      <div className={s.scroll()}>
        <table ref={setTable} className={s.table({ className })} {...props}>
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
  // The latest getters, without making them a reason to sort again: they're usually written inline.
  const latest = useRef(values);
  latest.current = values;
  // Sorted once per change of rows or sort, not on every render: a long table re-renders often.
  const sorted = useMemo(() => {
    const value = sort ? latest.current[sort.column] : undefined;
    if (!sort || !value) return [...rows];
    const sign = sort.direction === "ascending" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return order * sign;
    });
  }, [rows, sort]);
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

export type TableHeaderCellProps = Omit<ComponentPropsWithoutRef<"th">, "align"> & {
  align?: "start" | "end" | "center";
  /** Makes the column sortable, by this key: a click cycles ascending, descending, off. */
  sortKey?: string;
  /** Keeps the column in place as the table scrolls sideways: on the left, or on the right. */
  pin?: "start" | "end";
  /** Lets a long label take two lines. Rare: shorten the label first. */
  wrap?: boolean;
  /** Something after the label, outside its sort button, like a Spreadsheet column's resize handle. */
  after?: ReactNode;
};

/**
 * A sortable header's caret: always Phosphor's up and down caret, in the subtle color. Sorted, the half
 * that points the sort's way turns prominent: up for ascending, down for descending.
 */
export function SortCaret({ direction, className }: { direction?: "ascending" | "descending"; className?: string }) {
  const half = (on: boolean) => (on ? "text-neutral-prominent-default" : "text-neutral-subtle-default");
  return (
    <svg aria-hidden viewBox="0 0 256 256" className={className} data-direction={direction}>
      <path fill="currentColor" className={half(direction === "ascending")} d="M85.66,85.66L128,43.31l42.34,42.35a8,8,0,0,0,11.32-11.32l-48-48a8,8,0,0,0-11.32,0l-48,48A8,8,0,0,0,85.66,85.66Z" />
      <path fill="currentColor" className={half(direction === "descending")} d="M181.66,170.34a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-48-48a8,8,0,0,1,11.32-11.32L128,212.69l42.34-42.35A8,8,0,0,1,181.66,170.34Z" />
    </svg>
  );
}

function HeaderCell({ align, sortKey, pin, wrap, after, className, children, ...props }: TableHeaderCellProps) {
  const { bordered, sort, onSort } = useContext(TableContext);
  const direction = sortKey && sort?.column === sortKey ? sort.direction : undefined;
  const s = tableStyles({ bordered, align });
  const label = wrap ? <span className={s.headerWrap()}>{children}</span> : children;
  return (
    <th scope="col" data-pin={pin} aria-sort={sortKey ? (direction ?? "none") : undefined} className={s.headerCell({ className })} {...props}>
      {sortKey ? (
        <button type="button" onClick={() => onSort(sortKey)} className={s.sortButton()}>
          {label}
          <SortCaret direction={direction} className={s.sortIcon()} />
        </button>
      ) : (
        label
      )}
      {after}
    </th>
  );
}

/** The header's box: picks every row, mixed while some are picked. Needs an aria-label. */
function SelectHeaderCell({ className, ...props }: CheckboxControlProps) {
  const { bordered, selection = "hover" } = useContext(TableContext);
  const s = tableStyles({ bordered, selection });
  return (
    <th scope="col" data-select-cell={selection} className={s.headerCell({ className: s.selectCell({ className }) })}>
      <span className={s.selectBox()}>
        <Checkbox.Control {...props} />
      </span>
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
  const { lines, bordered } = useContext(TableContext);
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
      className={tableStyles({ lines, bordered, clickable, selected: Boolean(selected) }).row({ className })}
      {...props}
    >
      {children}
    </tr>
  );
}

export type TableCellProps = Omit<ComponentPropsWithoutRef<"td">, "onClick" | "align"> & {
  align?: "start" | "end" | "center";
  /** An amount or a count: the same text as other values, with tabular figures. End-align it. */
  numeric?: boolean;
  /** Before the name: a Phosphor icon on its own, in its text's color: 16px, or 20px at visualSize lg.
   *  For an icon in a box, use avatar with an icon. */
  icon?: PhosphorIcon;
  /** Before the name: a person or a company, as an Avatar, by its props, like `{ name: "Maya Chen" }`. */
  avatar?: Omit<AvatarProps, "size">;
  /** Before the name: a card, a card group or an account, as an Entity icon, by its props. */
  entity?: DistributiveOmit<EntityIconProps, "size">;
  /** Before the name: a network's or a token's mark, like usdc. */
  crypto?: CryptoIconName;
  /** Before the name, anything the other props can't show. Prefer them: they size the visual for you.
   *  Size this one as they do: 16px, or 20px at the large size, 32px only for a tile. */
  leftSlot?: ReactNode;
  /** A second line under the name, in the subtle color. Needs lines="double". */
  subtitle?: ReactNode;
  /** The visual's size, set for each kind: sm, 16px (an Avatar 20px, its smallest); lg, an Avatar
   *  32px and an icon, a card or a mark 20px. lg by default beside a subtitle in a double-line table,
   *  sm otherwise. A spreadsheet's name column takes lg. Never size a visual by hand. */
  visualSize?: "sm" | "lg";
  /** A word before the value that isn't part of it, in the subtle color, like To or From before a name. */
  before?: ReactNode;
  /** A card's or an account's last four digits, shown after the name as `· 4021` in the subtle color.
   *  The name truncates; these never do. */
  last4?: string;
  /** Does something with the cell's value, like filtering by it or copying it, without opening the
   *  row: the value takes a fill on hover. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The action's name, when the value alone doesn't say it, like Filter by Software. */
  actionLabel?: string;
};

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const IconLead = ({ icon: Icon, className }: { icon: PhosphorIcon; className: string }) => <Icon aria-hidden className={className} />;

export type CellValueProps = Pick<
  TableCellProps,
  "align" | "numeric" | "icon" | "avatar" | "entity" | "crypto" | "leftSlot" | "subtitle" | "visualSize" | "before" | "last4" | "onClick" | "actionLabel" | "children"
>;

/** What goes in a cell: the value, its visual and second line, or a button around them when the cell
 *  does something. `stopRow` keeps a press on that button from reaching the row. */
export function CellValue({
  align,
  numeric,
  icon,
  avatar,
  entity,
  crypto,
  leftSlot,
  subtitle,
  visualSize,
  before,
  last4,
  onClick,
  actionLabel,
  children: value0,
  lines,
  bordered,
  stopRow,
}: CellValueProps & Pick<TableVariants, "lines" | "bordered"> & { stopRow?: Record<string, (event: SyntheticEvent) => void> }) {
  // One visual before the name, sized for the cell: 32px beside two lines (a subtitle in a double-line
  // table), 20px beside one, so a card in a value column stays small in a tall row.
  const double = visualSize ? visualSize === "lg" : lines !== "single" && subtitle != null;
  const children = before ? (
    <>
      <span className="text-neutral-subtle-default">{before}</span> {value0}
    </>
  ) : (
    value0
  );
  const s = tableStyles({ bordered, align, numeric, lines: double ? "double" : "single" });
  const lead =
    leftSlot ??
    (icon ? (
      <span className={s.leadSlot()}>
        <IconLead icon={icon} className={s.leadIcon()} />
      </span>
    ) : avatar ? (
      <Avatar {...avatar} size={double ? "md" : "xs"} />
    ) : entity ? (
      <EntityIcon {...(entity as EntityIconProps)} className={s.leadEntity({ className: entity.className })} />
    ) : crypto ? (
      <CryptoIcon name={crypto} className={s.leadCrypto()} />
    ) : null);
  const identity = Boolean(lead || subtitle || last4);
  const value = identity ? (
    <div className={s.identity()}>
      {lead}
      <div className={s.identityText()}>
        <span className={s.identityLine()}>
          <span className={s.identityName()}>{children}</span>
          {last4 ? <span className={s.last4()}>· {last4}</span> : null}
        </span>
        {subtitle ? <span className={s.identitySubtitle()}>{subtitle}</span> : null}
      </div>
    </div>
  ) : (
    <div className={s.content()}>{children}</div>
  );
  if (!onClick) return value;
  return (
    <button
      type="button"
      aria-label={actionLabel}
      {...stopRow}
      onClick={(event) => {
        event.stopPropagation();
        onClick(event);
      }}
      onKeyDown={(event) => event.stopPropagation()}
      className={s.cellAction()}
    >
      {identity ? value : <span className={s.cellActionText()}>{children}</span>}
    </button>
  );
}

function Cell({ align, numeric, icon, avatar, entity, crypto, leftSlot, subtitle, visualSize, before, last4, onClick, actionLabel, className, children, ...props }: TableCellProps) {
  const { bordered, lines } = useContext(TableContext);
  const s = tableStyles({ bordered, align, numeric });
  return (
    <td className={s.cell({ className })} {...props}>
      <CellValue {...{ align, numeric, icon, avatar, entity, crypto, leftSlot, subtitle, visualSize, before, last4, onClick, actionLabel, lines, bordered }}>
        {children}
      </CellValue>
    </td>
  );
}

/** A row's box, to pick it for an action on several. A click on it never opens the row. Needs an aria-label. */
function SelectCell({ className, ...props }: CheckboxControlProps) {
  const { bordered, selection = "hover" } = useContext(TableContext);
  const s = tableStyles({ bordered, selection });
  return (
    <td data-select-cell={selection} onClick={(event) => event.stopPropagation()} className={s.cell({ className: s.selectCell({ className }) })}>
      <span className={s.selectBox()}>
        <Checkbox.Control {...props} />
      </span>
    </td>
  );
}

/** A row's own actions, as medium IconButtons, 32px, in a row of either height at its end. A click in it never opens the row. */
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
export function SectionHeader({ title, description, className, children, ...props }: TableSectionHeaderProps) {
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
export function Empty({ colSpan, title, description, icon }: { colSpan: number; title: string; description?: string; icon?: PhosphorIcon }) {
  return (
    <EmptyState.Root variant="table" colSpan={colSpan}>
      {icon ? <EmptyState.Icon icon={icon} /> : null}
      <EmptyState.Title>{title}</EmptyState.Title>
      {description ? <EmptyState.Description>{description}</EmptyState.Description> : null}
    </EmptyState.Root>
  );
}

/** The plain <table> parts, for Spreadsheet. */
export const HtmlTable = { Root, Header, HeaderCell, SelectHeaderCell, Body, Row, Cell, SelectCell, ActionsCell, Empty, SectionHeader };
