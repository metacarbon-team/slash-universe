"use client";

// Table: records in rows, as Slash's table views show them. A single-line table has 40px rows; a
// double-line one 56px rows, room for a cell with a second line, though most cells keep one. A
// caption-medium header over a rule, a row fill on hover, text cut with an ellipsis, never wrapped,
// and 14px icons in every cell. A row with an onClick opens something, like a drawer of details;
// current marks the one that's open. A cell with an onClick takes its own fill on hover, like a
// Description list action.
//
// Built on React Aria's table, a grid: Tab reaches the table once, the arrows move between rows and
// cells, Enter opens a row, and Space picks it when rows can be picked. Every row has an id.
//
//   <Table.Root aria-label="Requests" lines="single">
//     <Table.Header>
//       <Table.HeaderCell pin="start">Request</Table.HeaderCell>
//       <Table.HeaderCell align="end">Amount</Table.HeaderCell>
//     </Table.Header>
//     <Table.Body empty={<Table.Empty title="Nothing needs you" />}>
//       <Table.Row id={r.id} onClick={() => open(r.id)} current={r.id === openId}>
//         <Table.Cell>Card for Maya Chen</Table.Cell>
//         <Table.Cell align="end" numeric onClick={() => filterBy(r.amount)}>$2,000.00</Table.Cell>
//       </Table.Row>
//     </Table.Body>
//   </Table.Root>
//
// Sorting, picking rows and acting on one, with a section header above. With selectionMode, every row
// takes a box: on its hover by default, in the gutter before the first column; selection="always"
// gives them a column. Pin columns from the header: pin="start" keeps them on the left as the table
// scrolls, pin="end" on the right, as many as you need on each side.
//
//   const { sorted, sort, onSortChange } = useSort(bills, { vendor: (b) => b.vendor, amount: (b) => b.cents });
//   <Table.SectionHeader title="Bills" description="Due this month."><Button>Export</Button></Table.SectionHeader>
//   <Table.Root aria-label="Bills" sort={sort} onSortChange={onSortChange} selectionMode="multiple" selectedKeys={picked} onSelectionChange={setPicked}>
//     <Table.Header>
//       <Table.HeaderCell sortKey="vendor" pin="start">Vendor</Table.HeaderCell>
//       <Table.HeaderCell sortKey="amount" align="end">Amount</Table.HeaderCell>
//       <Table.HeaderCell pin="end"><span className="sr-only">Actions</span></Table.HeaderCell>
//     </Table.Header>
//     <Table.Body items={sorted}>
//       {(b) => (
//         <Table.Row id={b.id} textValue={b.vendor} onClick={() => open(b.id)}>
//           <Table.Cell icon={Storefront} subtitle={b.category}>{b.vendor}</Table.Cell>
//           <Table.Cell align="end" numeric>{b.amount}</Table.Cell>
//           <Table.ActionsCell><IconButton size="md" icon={Trash} label="Delete bill" onClick={() => remove(b.id)} /></Table.ActionsCell>
//         </Table.Row>
//       )}
//     </Table.Body>
//   </Table.Root>
//
// A long table, like every transaction: virtualized draws only the rows in view, so a table of
// thousands opens and sorts as fast as one of twenty. It fills its box's height and scrolls inside
// it, under a header that stays put, and its columns take the widths their headers set.
//
//   <div className="flex min-h-0 flex-1 flex-col">
//     <Table.Root aria-label="Transactions" lines="single" virtualized>
//       <Table.Header>
//         <Table.HeaderCell pin="start" width={280}>To or from</Table.HeaderCell>
//         <Table.HeaderCell align="end" width={140}>Amount</Table.HeaderCell>
//       </Table.Header>
//       <Table.Body items={transactions}>{(t) => <Table.Row id={t.id}>…</Table.Row>}</Table.Body>
//     </Table.Root>
//   </div>
//
// Groups, like transactions by status: a header over each group's rows, with its count and actions.
// A press folds the group to its header, and the table leaves its rows out; scrolled past in a
// virtualized table, the headers pile up under the column header.
//
//   <Table.GroupHeader id="pending" count={6} actions={<IconButton size="sm" icon={DotsThree} label="Pending actions" />}>
//     Pending
//   </Table.GroupHeader>

import {
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Collection as AriaCollection,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  TableLayout,
  Virtualizer,
  type ColumnProps,
  type Key,
  type Selection,
} from "react-aria-components";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { CaretDown, CaretRight, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { cn, tv } from "../lib/tv";
import { Badge } from "./badge";
import { Checkbox } from "./checkbox";
import { Counter } from "./counter";
import { EmptyState } from "./empty-state";
import { CellValue, SectionHeader, SortCaret, nextSort, tableStyles, usePinnedColumns, type CellValueProps, type TableSort, type TableVariants } from "./html-table";

export { useSort, type TableSectionHeaderProps, type TableSort } from "./html-table";
export type { Key, Selection } from "react-aria-components";

// The header row is 33px: caption medium's 17px line and 8px above and below. A virtualized table
// places its rows under it by that height.
const HEADER_HEIGHT = 33;
const ROW_HEIGHT = { single: 40, double: 56 } as const;

// What tableStyles gives the plain table by its place in the row (first:, last:, the cell after a box),
// this table gives by data attributes the row sets: a virtualized row wraps every cell in a box of
// its own, so every cell would be first and last.
const grid = tv({
  slots: {
    // A virtualized table is the scroll area itself, and fills its box; a plain one scrolls sideways in a wrapper.
    table: "w-full min-w-fit border-collapse bg-surface-neutral outline-none",
    scroller: "size-full min-h-0 overflow-auto bg-surface-neutral outline-none",
    // In a virtualized row, each cell sits in a box the virtualizer places. Pinned ones stay in the row's
    // flow, sticky, so a cell pinned to the end follows the boxes before it to the row's end and sticks
    // to the right edge there. Their boxes take the row's fill, so cells passing under them don't show.
    virtualRow: [
      "flex size-full",
      "[&>[role=presentation]:has(>[data-pin])]:bg-inherit",
      "[&>[role=presentation]:has(>[data-pin=end])]:sticky! [&>[role=presentation]:has(>[data-pin=end])]:right-0! [&>[role=presentation]:has(>[data-pin=end])]:left-auto!",
      "[&>[role=presentation]:has(>[data-pin-edge=end])]:ms-auto",
    ],
    // The same for the header's row, which React Aria draws inside the header's group.
    virtualHeader: [
      "relative size-full border-b-0 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:z-30 after:h-px after:bg-(--border-color-neutral-normal-default)",
      "[&_[role=row]]:flex [&_[role=row]]:size-full [&_[role=row]]:bg-inherit",
      // React Aria stacks header cells left over right; pinned ones go over every other.
      "[&_[role=row]>[role=presentation]:has(>[data-pin])]:bg-inherit [&_[role=row]>[role=presentation]:has(>[data-pin])]:z-20!",
      "[&_[role=row]>[role=presentation]:has(>[data-pin=end])]:sticky! [&_[role=row]>[role=presentation]:has(>[data-pin=end])]:right-0! [&_[role=row]>[role=presentation]:has(>[data-pin=end])]:left-auto!",
      "[&_[role=row]>[role=presentation]:has(>[data-pin-edge=end])]:ms-auto",
    ],
    headerCell: "bg-surface-neutral px-4 py-2 text-left whitespace-nowrap outline-none data-first:pl-[var(--inset-x,1.5rem)] data-last:pr-[var(--inset-x,1.5rem)] data-after-box:pl-0",
    cell: "px-4 text-left whitespace-nowrap outline-none data-first:pl-[var(--inset-x,1.5rem)] data-last:pr-[var(--inset-x,1.5rem)] data-after-box:pl-0",
    // In a virtualized row a cell fills its box, its value centred on the row's height.
    virtualCell: "flex size-full min-w-0 items-center",
    // The box's 24px: before the first column, where the first column's padding would be, so text stays
    // 24px from the edge either way. Hover: the box shows on the row's hover, when it's picked, and on
    // every row once any is. Always: shown in every row.
    selectCell: "relative w-6 min-w-6 p-0",
    selectBox: "absolute top-1/2 left-1 z-20 flex -translate-y-1/2",
    actionsCell: "w-px pr-4 text-right data-last:pr-4",
  },
  variants: {
    bordered: {
      true: {
        // A pinned edge's rule is the only line there: the cell on either side of it draws none.
        cell: "border-r border-neutral-normal-default data-last:border-r-0 data-[pin-edge=start]:border-r-0 data-before-pin-end:border-r-0",
        headerCell: "border-r border-neutral-normal-default data-last:border-r-0 data-[pin-edge=start]:border-r-0 data-before-pin-end:border-r-0",
      },
    },
    selection: {
      hover: {
        selectBox: [
          "opacity-0 transition-opacity duration-100 ease-out",
          "group-hover/row:opacity-100 focus-within:opacity-100 group-data-selected/row:opacity-100 group-data-focus-visible-within/row:opacity-100",
          "group-data-has-selection/table:opacity-100",
        ],
      },
      always: {},
    },
    align: {
      start: { headerCell: "text-left", cell: "text-left", virtualCell: "justify-start" },
      end: { headerCell: "text-right", cell: "text-right", virtualCell: "justify-end" },
      center: { headerCell: "text-center", cell: "text-center", virtualCell: "justify-center" },
    },
    // Amounts are body text like every other value, with tabular figures so a column of them lines up.
    numeric: { true: { cell: "tabular-nums" } },
  },
});

// The pinned cells' rules and stickiness: the same as the plain table's.
const pinned = [
  "data-pin:sticky data-pin:z-10 data-pin:bg-inherit",
  "data-[pin-edge=start]:shadow-[inset_-1px_0_0_var(--border-color-neutral-normal-default)]",
  "data-[pin-edge=end]:shadow-[inset_1px_0_0_var(--border-color-neutral-normal-default)]",
];

type Pin = "start" | "end" | undefined;
type ColumnInfo = { pin: Pin; align?: "start" | "end" | "center" };

type TableContextValue = Pick<TableVariants, "lines" | "bordered"> & {
  selection: "hover" | "always";
  checkboxes: boolean;
  virtualized: boolean;
  /** Each column's pin and alignment, in order, from the header; the cells follow them. */
  columns: ColumnInfo[];
  /** The body's group rows, and the one stuck under the header. */
  groups: GroupStore;
};

type Group = { key: Key; index: number; label: ReactNode };

/** A group header, where it sits among the rows, and what its stuck copy shows and does. */
type Header = { key: Key; index: number; props: TableGroupHeaderProps; afterRow: boolean };

/**
 * The body's group rows, where they sit among the rows, and which one is stuck under the header:
 * the stuck one is drawn over the rows, apart from React Aria's rows, so it follows the scroll
 * exactly, and its own row hides its badge.
 */
class GroupStore {
  list: Group[] = [];
  headers: Header[] = [];
  private afterRows = new Set<Key>();
  /** The group rows drawn over the rows instead: the stuck one, and the next one as it slides over. */
  hidden: [Key | null, Key | null] = [null, null];
  private listeners = new Set<() => void>();
  private listListeners = new Set<() => void>();
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  subscribeList = (listener: () => void) => {
    this.listListeners.add(listener);
    return () => this.listListeners.delete(listener);
  };
  isHidden = (key: Key) => this.hidden[0] === key || this.hidden[1] === key;
  /** Groups folded or opened inside the table, for headers that don't control it themselves. */
  private own = new Map<Key, boolean>();
  foldingVersion = 0;
  private foldingListeners = new Set<() => void>();
  subscribeFolding = (listener: () => void) => {
    this.foldingListeners.add(listener);
    return () => this.foldingListeners.delete(listener);
  };
  isExpanded = (key: Key, expanded: boolean | undefined, defaultExpanded: boolean | undefined) =>
    expanded ?? this.own.get(key) ?? defaultExpanded ?? true;
  /** Folds or opens a group: on its own unless its header controls it, and always tells the header. */
  toggle(props: TableGroupHeaderProps) {
    const next = !this.isExpanded(props.id, props.expanded, props.defaultExpanded);
    if (props.expanded === undefined) {
      this.own.set(props.id, next);
      this.foldingVersion++;
      for (const l of this.foldingListeners) l();
    }
    props.onExpandedChange?.(next);
  }
  /** Whether a group header comes right after a row, so it draws its own top rule. */
  isAfterRow = (key: Key) => this.afterRows.has(key);
  setList(list: Group[], headers: Header[] = []) {
    this.list = list;
    this.headers = headers;
    this.afterRows = new Set(headers.filter((h) => h.afterRow).map((h) => h.key));
    for (const l of this.listListeners) l();
  }
  setHidden(stuck: Key | null, next: Key | null) {
    if (stuck === this.hidden[0] && next === this.hidden[1]) return;
    this.hidden = [stuck, next];
    for (const l of this.listeners) l();
  }
}
// Every cell reads this, and React Aria keeps every row of a long table rendered off screen to know
// them: it changes only with the table's options, never with picking or sorting, so those don't
// draw every cell again. The sort has its own, for the header.
const TableContext = createContext<TableContextValue>({
  lines: "double",
  bordered: false,
  selection: "hover",
  checkboxes: false,
  virtualized: false,
  columns: [],
  groups: new GroupStore(),
});
const SortContext = createContext<TableSort>(null);
// Where a header cell or a cell sits among the columns, not counting the box column.
const IndexContext = createContext<number | null>(null);

/** Each child, told its index. Keys carry over, so React still tells them apart. */
function withIndex(children: ReactNode) {
  return Children.toArray(children).map((child, i) => (
    <IndexContext.Provider key={isValidElement(child) && child.key != null ? child.key : i} value={i}>
      {child}
    </IndexContext.Provider>
  ));
}

/** The pins of a row of columns: the innermost on each side draws the rule, and a cell just before
 *  the end pins draws no rule of its own in a bordered table. */
function placeOf(columns: ColumnInfo[], index: number | null, checkboxes: boolean) {
  if (index == null) return {};
  const pins = columns.map((c) => c.pin);
  const lastStart = pins.lastIndexOf("start");
  const firstEnd = pins.indexOf("end");
  const pin = pins[index];
  return {
    "data-pin": pin,
    "data-pin-edge": index === lastStart ? "start" : index === firstEnd ? "end" : undefined,
    "data-before-pin-end": firstEnd > 0 && index === firstEnd - 1 && !pin ? "" : undefined,
    "data-first": index === 0 && !checkboxes ? "" : undefined,
    "data-after-box": index === 0 && checkboxes ? "" : undefined,
    "data-last": index === columns.length - 1 ? "" : undefined,
  };
}

// Pinned columns in a virtualized table: the virtualizer keeps them drawn and sticky, whatever's in view.
// The box column sticks with them when the first column is pinned.
// TableLayout builds a row's cells only as far as the view reaches, so a column pinned to the end,
// past it, would have no cell to keep: build every cell of a row it lays out. Rows still come and go.
class PinnedTableLayout<T> extends TableLayout<T> {
  protected isStickyColumn(node: { props?: Record<string, unknown> }) {
    return Boolean(node.props?.["data-pin"]);
  }
  // The header's and the body's boxes clip by default, which would make them the boxes pinned cells
  // stick inside, and they never scroll sideways: let them overflow, so pinned cells stick to the
  // table's scroll area instead.
  protected buildTableHeader() {
    const header = super.buildTableHeader();
    header.layoutInfo.allowOverflow = true;
    return header;
  }
  protected buildRowGroup(...args: Parameters<TableLayout<T>["buildRowGroup"]>) {
    const group = super.buildRowGroup(...args);
    group.layoutInfo.allowOverflow = true;
    return group;
  }
  protected buildRow(...args: Parameters<TableLayout<T>["buildRow"]>) {
    const self = this as unknown as { requestedRect: { width: number } };
    const width = self.requestedRect.width;
    self.requestedRect.width = Number.MAX_SAFE_INTEGER;
    try {
      return super.buildRow(...args);
    } finally {
      self.requestedRect.width = width;
    }
  }
}

export type TableRootProps = {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  children: ReactNode;
  /** single: 40px rows, one line in every cell. double, the default: 56px rows, room for a second line. */
  lines?: "single" | "double";
  /** Rules between rows and columns, like an accounting table. */
  bordered?: boolean;
  /** The sort, controlled. Pass useSort's `sort` and `onSortChange`. */
  sort?: TableSort;
  /** The sort it starts with, uncontrolled. */
  defaultSort?: TableSort;
  /** Called with the next sort when a sortable header is pressed: ascending, descending, then off. */
  onSortChange?: (sort: TableSort) => void;
  /** multiple: every row takes a box, to pick several for an action on all of them, and the header a box that picks them all. */
  selectionMode?: "none" | "multiple";
  /** The picked rows' ids, controlled, or "all". */
  selectedKeys?: Selection;
  /** The rows picked to start with, uncontrolled. */
  defaultSelectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  /** Rows that can't be picked or opened. */
  disabledKeys?: Iterable<Key>;
  /** Where the boxes go. hover, the default: in the 24px before the first column, shown on the row's
   *  hover, when it's picked, and on every row once any is. always: a column of boxes, all shown. */
  selection?: "hover" | "always";
  /**
   * Draws only the rows in view, for a table that can hold hundreds or thousands of rows, like every
   * transaction. The table fills its box's height and scrolls inside it, under a header that stays
   * put: give it a box with a height. Columns take the widths their headers set, or share what's left.
   */
  virtualized?: boolean;
};

function Root({
  lines = "double",
  bordered = false,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disabledKeys,
  selection = "hover",
  virtualized = false,
  className,
  children,
  ...aria
}: TableRootProps) {
  const [ownSort, setOwnSort] = useState<TableSort>(defaultSort);
  const sort = sortProp !== undefined ? sortProp : ownSort;
  // The picked rows, to show every box once any is picked: rows out of view aren't there to ask.
  const [ownSelected, setOwnSelected] = useState<Selection>(defaultSelectedKeys ?? new Set());
  const selected = selectedKeys ?? ownSelected;
  const hasSelection = selected === "all" || [...selected].length > 0;
  const [table, setTable] = useState<HTMLTableElement | null>(null);
  // Offsets for a plain table's pinned columns come from the header's widths, in the browser.
  usePinnedColumns(virtualized ? null : table);

  const checkboxes = selectionMode === "multiple";
  // Filled in by the header as it renders, before the body: each column's pin and alignment.
  const [columns] = useState<ColumnInfo[]>(() => []);
  const [groups] = useState(() => new GroupStore());
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const context = useMemo(
    () => ({ lines, bordered, selection, checkboxes, virtualized, columns, groups }),
    [lines, bordered, selection, checkboxes, virtualized, columns, groups],
  );
  const s = grid();
  const ariaTable = (
    <AriaTable
      ref={(element) => {
        if (virtualized) setScroller(element instanceof HTMLElement ? element : null);
        else setTable(element instanceof HTMLTableElement ? element : null);
      }}
      {...aria}
      selectionMode={selectionMode}
      selectionBehavior="toggle"
      selectedKeys={selectedKeys}
      defaultSelectedKeys={defaultSelectedKeys}
      onSelectionChange={(keys) => {
        setOwnSelected(keys);
        onSelectionChange?.(keys);
      }}
      disabledKeys={disabledKeys}
      sortDescriptor={sort ?? undefined}
      onSortChange={(descriptor) => {
        const next = nextSort(sort, String(descriptor.column));
        setOwnSort(next);
        onSortChange?.(next);
      }}
      className={virtualized ? s.scroller() : s.table()}
      style={virtualized ? { scrollPaddingTop: HEADER_HEIGHT } : undefined}
    >
      {children}
    </AriaTable>
  );
  return (
    <TableContext.Provider value={context}>
      <SortContext.Provider value={sort}>
      {/* The table's box: it scrolls a plain table sideways, and a virtualized one fills it and scrolls inside.
          In a Card, Dialog, Drawer or Popover it runs out to the edges by the container's --inset-x, and its
          edge columns keep that much inside, so they line up with the header. */}
      <div data-has-selection={hasSelection || undefined} className={cn("group/table mx-[calc(var(--bleed-x,0px)*-1)] w-[calc(100%+2*var(--bleed-x,0px))]", virtualized ? "relative flex min-h-0 flex-1 flex-col" : "overflow-x-auto", className)}>
        {virtualized ? (
          <>
            <Virtualizer layout={PinnedTableLayout} layoutOptions={{ rowHeight: ROW_HEIGHT[lines], headingHeight: HEADER_HEIGHT }}>
              {ariaTable}
            </Virtualizer>
            <StuckGroup scroller={scroller} groups={groups} rowHeight={ROW_HEIGHT[lines]} />
            <PiledHeaders scroller={scroller} groups={groups} rowHeight={ROW_HEIGHT[lines]} />
          </>
        ) : (
          ariaTable
        )}
      </div>
      </SortContext.Provider>
    </TableContext.Provider>
  );
}

/** The header row. Its children are Table.HeaderCell; with selectionMode, a box that picks every row comes first. */
function Header({ className, children }: { className?: string; children: ReactNode }) {
  const context = useContext(TableContext);
  const { checkboxes, virtualized, selection, bordered } = context;
  // Read each column's pin and alignment off its props, so every cell, this row's too, knows where
  // the pinned columns end before any of them renders.
  context.columns.length = 0;
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    const props = child.props as TableHeaderCellProps;
    context.columns.push({ pin: props.pin, align: props.align });
  }
  const s = grid({ bordered, selection });
  const pinBox = context.columns[0]?.pin === "start";
  return (
    <AriaTableHeader className={tableStyles().headerRow({ className: cn(virtualized && s.virtualHeader(), className) })}>
      {checkboxes ? (
        <AriaColumn
          width={24}
          minWidth={24}
          data-select-cell={selection}
          data-pin={pinBox ? "start" : undefined}
          data-first=""
          className={s.headerCell({ className: cn(s.selectCell(), virtualized && s.virtualCell(), pinned, "data-pin:bg-surface-neutral") })}
        >
          <span className={s.selectBox()}>
            <SelectionBox />
          </span>
        </AriaColumn>
      ) : null}
      {withIndex(children)}
    </AriaTableHeader>
  );
}

export type TableHeaderCellProps = {
  children?: ReactNode;
  className?: string;
  /** The column's id, when it has no sortKey. */
  id?: Key;
  align?: "start" | "end" | "center";
  /** Makes the column sortable, by this key: a press cycles ascending, descending, off. */
  sortKey?: string;
  /** Keeps the column in place as the table scrolls sideways: on the left, or on the right. */
  pin?: "start" | "end";
  /** Lets a long label take two lines. Rare: shorten the label first. Not in a virtualized table. */
  wrap?: boolean;
  /** Marks the column that names each row, like the vendor, for screen readers. The first column by default. */
  isRowHeader?: boolean;
  /** A virtualized table's column width: px, like 160, or a share of what's left, like "2fr". */
  width?: ColumnProps["width"];
  /** With width as a share, the least it takes, in px. */
  minWidth?: ColumnProps["minWidth"];
  /** With width as a share, the most it takes, in px. */
  maxWidth?: ColumnProps["maxWidth"];
};

function HeaderCell({ id, align, sortKey, pin, wrap, isRowHeader, width, minWidth, maxWidth, className, children }: TableHeaderCellProps) {
  const { bordered, columns, checkboxes, virtualized } = useContext(TableContext);
  const sort = useContext(SortContext);
  const index = useContext(IndexContext);
  const direction = sortKey && sort?.column === sortKey ? sort.direction : undefined;
  const t = tableStyles({ bordered, align });
  const s = grid({ bordered, align });
  const label = wrap && !virtualized ? <span className={t.headerWrap()}>{children}</span> : children;
  return (
    <AriaColumn
      id={sortKey ?? id}
      allowsSorting={Boolean(sortKey)}
      isRowHeader={isRowHeader ?? index === 0}
      width={width}
      minWidth={minWidth}
      maxWidth={maxWidth}
      {...placeOf(columns, index, checkboxes)}
      className={cn(
        s.headerCell(),
        virtualized && s.virtualCell(),
        pinned,
        // The header's row has no fill of its own here: a pinned header cell takes the surface itself.
        "data-pin:bg-surface-neutral",
        // The sort button's fill and ring, on the column, which is what takes focus.
        sortKey && "group/sort cursor-pointer",
        className,
      )}
    >
      {sortKey ? (
        <span
          className={cn(
            t.sortButton(),
            "group-hover/sort:bg-interactive-neutral-normal-hover group-data-focus-visible/sort:outline-2 group-data-focus-visible/sort:outline-offset-1 group-data-focus-visible/sort:outline-focus",
          )}
        >
          {label}
          <SortCaret direction={direction} className={t.sortIcon()} />
        </span>
      ) : (
        label
      )}
    </AriaColumn>
  );
}

/** The box itself: the one React Aria checks for the row, or for every row in the header. */
function SelectionBox() {
  return (
    <AriaCheckbox slot="selection" className="group/box flex cursor-pointer outline-none">
      {({ isSelected, isIndeterminate, isFocusVisible }) => (
        <Checkbox.Box
          checked={isSelected}
          indeterminate={isIndeterminate}
          className={cn(isFocusVisible && "outline-2 outline-offset-1 outline-focus", "group-hover/box:border-neutral-normal-hover")}
        />
      )}
    </AriaCheckbox>
  );
}

export type TableBodyProps<T extends object> = {
  className?: string;
  /** The rows, for a row from each: pass `items` and a function. Needed for a long, virtualized table. */
  items?: Iterable<T>;
  /** Rows written out, or a function that gives a row for each of `items`. */
  children: ReactNode | ((item: T) => ReactElement);
  /** Values the rows read besides their item, so they draw again when one changes, like the open row's id. */
  dependencies?: readonly unknown[];
  /** What shows when there are no rows: Table.Empty, or an Empty state with actions. */
  empty?: ReactNode;
};

function Body<T extends object>({ className, items, children, dependencies, empty }: TableBodyProps<T>) {
  const { groups } = useContext(TableContext);
  const folding = useSyncExternalStore(groups.subscribeFolding, () => groups.foldingVersion, () => 0);
  // The rows a folded group header keeps out, and where each group row and header sits among the
  // rest: a virtualized table sticks the day in view and piles the headers scrolled past.
  const { list, headers, shownItems, shownChildren } = useMemo(() => {
    const all = typeof children === "function" ? [...(items ?? [])] : null;
    const rows: unknown[] = all ? all.map((item) => (children as (item: T) => ReactElement)(item)) : Children.toArray(children as ReactNode);
    const grouped = rows.some((row) => isValidElement(row) && (row.type === GroupRow || row.type === GroupHeader));
    // The copy, not items itself: a one-shot iterable is spent once read here.
    if (!grouped) return { list: [] as Group[], headers: [] as Header[], shownItems: all ?? items, shownChildren: children };
    const kept: number[] = [];
    let open = true;
    rows.forEach((row, index) => {
      if (isValidElement(row) && row.type === GroupHeader) {
        const props = row.props as TableGroupHeaderProps;
        open = groups.isExpanded(props.id, props.expanded, props.defaultExpanded);
        kept.push(index);
      } else if (open || !(isValidElement(row) && row.type === Row)) kept.push(index);
    });
    const shown = kept.map((index) => rows[index]);
    const found: Group[] = [];
    const heads: Header[] = [];
    shown.forEach((row, index) => {
      if (!isValidElement(row)) return;
      if (row.type === GroupRow) {
        const props = row.props as TableGroupRowProps;
        found.push({ key: props.id, index, label: props.children });
      } else if (row.type === GroupHeader) {
        const props = row.props as TableGroupHeaderProps;
        const before = shown[index - 1];
        heads.push({ key: props.id, index, props, afterRow: index > 0 && !(isValidElement(before) && before.type === GroupHeader) });
      }
    });
    return { list: found, headers: heads, shownItems: all ? kept.map((index) => all[index]) : undefined, shownChildren: all ? children : (shown as ReactNode) };
    // folding: a group folded or opened inside the table changes which rows show. dependencies: a
    // controlled GroupHeader's expanded can change with them while the renderer stays the same.
  }, [items, children, groups, folding, dependencies]);
  useLayoutEffect(() => groups.setList(list, headers), [groups, list, headers]);
  return (
    <AriaTableBody<T> items={shownItems} dependencies={dependencies} renderEmptyState={empty ? () => empty : undefined} className={className}>
      {shownChildren}
    </AriaTableBody>
  );
}

export type TableRowProps = {
  /** The row's id: React Aria tells rows apart by it, and picked rows are their ids. */
  id: Key;
  className?: string;
  children: ReactNode;
  /** Opens the row's record: a click, or Enter on the row. */
  onClick?: () => void;
  /** The row whose record is open, like in a drawer of details: it keeps the hover fill. */
  current?: boolean;
  /** What a screen reader and type-to-find call the row, when its first cell isn't plain text. */
  textValue?: string;
};

function Row({ id, onClick, current, textValue, className, children }: TableRowProps) {
  const { lines, bordered, checkboxes, virtualized, selection } = useContext(TableContext);
  const s = grid({ bordered, selection });
  return (
    <AriaRow
      id={id}
      textValue={textValue}
      onAction={onClick}
      data-current={current || undefined}
      className={tableStyles({ lines, bordered, clickable: Boolean(onClick) }).row({
        className: cn(
          "outline-none data-current:bg-surface-subtle data-selected:bg-surface-subtle",
          "data-focus-visible:bg-surface-subtle data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus",
          virtualized && cn(s.virtualRow(), "h-full"),
          className,
        ),
      })}
    >
      {checkboxes ? <SelectCell /> : null}
      {withIndex(children)}
    </AriaRow>
  );
}

export type TableGroupRowProps = {
  /** The row's id, apart from every other row's. */
  id: Key;
  /** What the rows under it share, like their day: "Dec 18th, 2026" or "Scheduled for Jan 1st, 2027". */
  children: ReactNode;
  /** What a screen reader calls the row, when the label isn't plain text. */
  textValue?: string;
  className?: string;
};

/**
 * A row that names the rows under it, like a day over its transactions: a neutral Badge across every
 * column. It can't be picked or opened. In a virtualized table, the one whose rows are in view sticks
 * under the header, over them, until the next one pushes it up.
 */
function GroupRow({ id, children, textValue, className }: TableGroupRowProps) {
  const { lines, columns, checkboxes, virtualized, groups } = useContext(TableContext);
  const stuck = useSyncExternalStore(groups.subscribe, () => groups.isHidden(id), () => false);
  return (
    <AriaRow
      id={id}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      isDisabled
      disabledBehavior="selection"
      data-group-row=""
      className={cn(
        "pointer-events-none outline-none data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus",
        virtualized ? "h-full" : lines === "single" ? "h-10" : "h-14",
        className,
      )}
    >
      <AriaCell colSpan={columns.length + (checkboxes ? 1 : 0)} className={cn("px-[var(--inset-x,1.5rem)] py-0 align-middle", virtualized && "flex size-full items-center")}>
        <Badge size="sm" type="filled" color="neutral" className={stuck ? "invisible" : undefined}>
          {children}
        </Badge>
      </AriaCell>
    </AriaRow>
  );
}

export type TableGroupHeaderProps = {
  /** The header's id among the rows. */
  id: Key;
  /** The group's name. */
  children: ReactNode;
  /** How many rows the group holds, in a Counter after its name: shown open or folded. */
  count?: number;
  /** Whether the group's rows show, to control it; folded, only its header does. Leave it out and the table folds and opens it itself. */
  expanded?: boolean;
  /** Whether the group starts open, when the table folds it itself. Open by default. */
  defaultExpanded?: boolean;
  /** Called with the new state when the header is pressed, or Enter on it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** The group's own actions at the header's end, like a small IconButton for a menu: shown on its hover. */
  actions?: ReactNode;
  /** What a screen reader and type-to-find call the header, when its name isn't plain text. */
  textValue?: string;
  className?: string;
};

// The header's look, the same on its row and on its stuck copy: a light band with a rule under it.
const groupBand = tv({
  slots: {
    band: [
      "group/band cursor-pointer border-b border-neutral-normal-default bg-neutral-subtle-default text-neutral-normal-default outline-none",
      "transition-colors duration-100 ease-out hover:bg-surface-subtle hover:transition-none",
    ],
    // The caret sits in the 24px before the first column, where a row's box would.
    content: "relative flex size-full min-w-0 items-center pr-4 pl-[var(--inset-x,1.5rem)]",
    caret: "absolute top-1/2 left-1.5 size-icons-xs -translate-y-1/2 text-neutral-subtle-default",
    name: "flex min-w-0 flex-1 items-center gap-1.5",
    label: "truncate typography-body-medium",
    actions: "flex items-center gap-1 opacity-0 transition-opacity duration-100 ease-out group-hover/band:opacity-100 focus-within:opacity-100 has-data-pressed:opacity-100 has-aria-expanded:opacity-100",
  },
});

function GroupHeaderContent({ children, count, expanded = true, actions, inertActions }: Pick<TableGroupHeaderProps, "children" | "count" | "expanded" | "actions"> & { inertActions?: boolean }) {
  const s = groupBand();
  const Caret = expanded ? CaretDown : CaretRight;
  return (
    <div className={s.content()}>
      <Caret weight="fill" aria-hidden className={s.caret()} />
      <span className={s.name()}>
        <span className={s.label()}>{children}</span>
        {count === undefined ? null : <Counter>{count}</Counter>}
      </span>
      {actions ? (
        <div className={s.actions()} inert={inertActions} onClick={keepInside} onKeyDown={keepInside} {...stopRow}>
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/**
 * A group's header: its name and count over its rows, a caret that folds them away, and its actions.
 * A folded group keeps its header, so every group can fold down to a list of headers. In a
 * virtualized table, the headers of the groups scrolled into pile up under the column header.
 */
function GroupHeader(props: TableGroupHeaderProps) {
  const { id, children, count, actions, textValue, className } = props;
  const { lines, columns, checkboxes, virtualized, groups } = useContext(TableContext);
  const expanded = useSyncExternalStore(groups.subscribeFolding, () => groups.isExpanded(id, props.expanded, props.defaultExpanded), () => props.expanded ?? props.defaultExpanded ?? true);
  const afterRow = useSyncExternalStore(groups.subscribeList, () => groups.isAfterRow(id), () => false);
  const s = groupBand();
  return (
    <AriaRow
      id={id}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      isDisabled
      disabledBehavior="selection"
      onAction={() => groups.toggle(props)}
      data-group-header=""
      data-expanded={expanded || undefined}
      className={s.band({
        className: cn(
          "data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-focus",
          // A plain table's rules collapse into one between neighbours; a virtualized row draws its top
          // rule itself, only after a row: under the column header or another header, theirs is enough.
          virtualized ? cn("h-full", afterRow && "shadow-[inset_0_1px_0_var(--border-color-neutral-normal-default)]") : cn("border-t", lines === "single" ? "h-10" : "h-14"),
          className,
        ),
      })}
    >
      <AriaCell colSpan={columns.length + (checkboxes ? 1 : 0)} className={cn("p-0 align-middle", virtualized ? "flex size-full" : lines === "single" ? "h-10" : "h-14")}>
        <GroupHeaderContent count={count} expanded={expanded} actions={actions}>
          {children}
        </GroupHeaderContent>
      </AriaCell>
    </AriaRow>
  );
}

/**
 * The group headers scrolled past, piled up under the column header in order, each a full row that
 * folds its group like its own row does. A header joins the pile the moment it reaches it, at the
 * place it already had, so nothing jumps; the rows scroll on under the pile.
 */
function PiledHeaders({ scroller, groups, rowHeight }: { scroller: HTMLElement | null; groups: GroupStore; rowHeight: number }) {
  const [piled, setPiled] = useState(0);
  const [width, setWidth] = useState<number | null>(null);
  const [headers, setHeaders] = useState<Header[]>(groups.headers);
  // A header folded or opened from the pile stays where it was pressed: the rows under it change,
  // so the scroll moves to keep it at its place in the pile.
  const anchor = useRef<Key | null>(null);
  useLayoutEffect(() => {
    if (!scroller) return;
    const update = () => {
      const list = groups.headers;
      if (anchor.current !== null) {
        const at = list.findIndex((h) => h.key === anchor.current);
        if (at >= 0) scroller.scrollTop = (list[at].index - at) * rowHeight;
        anchor.current = null;
      }
      const top = scroller.scrollTop;
      // Header j piles at j rows down, once its own row scrolls up to there: the rows before it,
      // not counting headers, have scrolled away. That count only grows, so the pile is a prefix.
      let low = 0;
      let high = list.length - 1;
      let count = 0;
      while (low <= high) {
        const mid = (low + high) >> 1;
        if ((list[mid].index - mid) * rowHeight < top) {
          count = mid + 1;
          low = mid + 1;
        } else high = mid - 1;
      }
      setPiled(count);
      setHeaders(list);
      setWidth(scroller.clientWidth);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const off = groups.subscribeList(update);
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    return () => {
      scroller.removeEventListener("scroll", update);
      off();
      observer.disconnect();
    };
  }, [scroller, groups, rowHeight]);
  if (!piled) return null;
  const s = groupBand();
  return (
    <div aria-hidden className="absolute left-0 z-10 flex flex-col" style={{ top: HEADER_HEIGHT, width: width ?? undefined }}>
      {headers.slice(0, piled).map(({ key, props }) => (
        <div
          key={String(key)}
          className={s.band()}
          style={{ height: rowHeight }}
          onClick={() => {
            anchor.current = key;
            groups.toggle(props);
          }}
        >
          {/* The pile is hidden from screen readers, so its actions are out of reach of the keyboard too. */}
          <GroupHeaderContent count={props.count} expanded={groups.isExpanded(key, props.expanded, props.defaultExpanded)} actions={props.actions} inertActions>
            {props.children}
          </GroupHeaderContent>
        </div>
      ))}
    </div>
  );
}

/**
 * The group row whose rows are under the header, stuck there over them. The next one slides over it
 * and covers it, and the stuck one goes under it, hidden from the incoming badge's top edge down.
 * Both are drawn apart from React Aria's rows and moved on every scroll, so they never lag, and the
 * group rows they stand for hide their own badges meanwhile.
 */
function StuckGroup({ scroller, groups, rowHeight }: { scroller: HTMLElement | null; groups: GroupStore; rowHeight: number }) {
  const stuckLayer = useRef<HTMLDivElement>(null);
  const nextLayer = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<{ stuck: Group | null; next: Group | null }>({ stuck: null, next: null });
  const shown = useRef<{ stuck: Key | null; next: Key | null }>({ stuck: null, next: null });
  const place = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    if (!scroller) return;
    const update = () => {
      const top = scroller.scrollTop;
      const list = groups.list;
      // The last group row that starts above the header's bottom edge.
      let low = 0;
      let high = list.length - 1;
      let at = -1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        if (list[mid].index * rowHeight < top) {
          at = mid;
          low = mid + 1;
        } else high = mid - 1;
      }
      const stuck = at >= 0 ? list[at] : null;
      // The next one, while its row is inside the stuck one's: from then on it's drawn here.
      const following = list[at + 1];
      const nextY = following ? following.index * rowHeight - top : Infinity;
      const next = stuck && following && nextY < rowHeight ? following : null;
      if ((stuck?.key ?? null) !== shown.current.stuck || (next?.key ?? null) !== shown.current.next) {
        shown.current = { stuck: stuck?.key ?? null, next: next?.key ?? null };
        setLabels({ stuck, next });
        groups.setHidden(shown.current.stuck, shown.current.next);
      }
      const x = -scroller.scrollLeft;
      if (stuckLayer.current) {
        stuckLayer.current.style.transform = `translateX(${x}px)`;
        // Hidden from the incoming badge's top edge down, as if under it.
        const covered = next ? Math.max(0, rowHeight - nextY - BADGE_TOP(rowHeight)) : 0;
        stuckLayer.current.style.clipPath = covered ? `inset(0 0 ${covered}px 0)` : "";
      }
      if (nextLayer.current && next) nextLayer.current.style.transform = `translate(${x}px, ${nextY}px)`;
    };
    place.current = update;
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const off = groups.subscribeList(update);
    return () => {
      scroller.removeEventListener("scroll", update);
      off();
      groups.setHidden(null, null);
    };
  }, [scroller, groups, rowHeight]);
  // Once a new badge is drawn, put it where the scroll has it.
  useLayoutEffect(() => place.current(), [labels]);
  if (!labels.stuck) return null;
  const layer = "absolute inset-x-0 top-0 flex items-center px-[var(--inset-x,1.5rem)]";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 overflow-hidden" style={{ top: HEADER_HEIGHT, height: rowHeight * 2 }}>
      <div ref={stuckLayer} className={layer} style={{ height: rowHeight }}>
        <Badge size="sm" type="filled" color="neutral">
          {labels.stuck.label}
        </Badge>
      </div>
      {labels.next ? (
        <div ref={nextLayer} className={layer} style={{ height: rowHeight }}>
          <Badge size="sm" type="filled" color="neutral">
            {labels.next.label}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}

/** Where a small badge's top sits in a row: centred, 24px tall. */
const BADGE_TOP = (rowHeight: number) => rowHeight / 2 - 12;

/** A row's box, before its first cell. A press on it picks the row without opening it. */
function SelectCell() {
  const { bordered, selection, columns, virtualized } = useContext(TableContext);
  const s = grid({ bordered, selection });
  return (
    <AriaCell data-select-cell={selection} data-pin={columns[0]?.pin === "start" ? "start" : undefined} data-first="" className={s.cell({ className: cn(s.selectCell(), virtualized && s.virtualCell(), pinned) })}>
      <span className={s.selectBox()}>
        <SelectionBox />
      </span>
    </AriaCell>
  );
}

// A press inside a cell's own button or a row's actions is theirs: it never reaches the row to open it.
const keepInside = (event: SyntheticEvent) => event.stopPropagation();
const stopRow = { onPointerDown: keepInside, onPointerUp: keepInside, onMouseDown: keepInside, onMouseUp: keepInside };

export type TableCellProps = Omit<CellValueProps, "children"> & {
  children?: ReactNode;
  className?: string;
  /** What a screen reader calls the cell, when its children aren't plain text. */
  textValue?: string;
};

function Cell({ className, textValue, children, align: ownAlign, ...value }: TableCellProps) {
  const { bordered, lines, columns, checkboxes, virtualized } = useContext(TableContext);
  const index = useContext(IndexContext);
  // Cells follow their column's alignment unless they set their own.
  const align = ownAlign ?? (index != null ? columns[index]?.align : undefined);
  const s = grid({ bordered, align, numeric: value.numeric });
  return (
    <AriaCell
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      {...placeOf(columns, index, checkboxes)}
      className={cn(s.cell(), virtualized && s.virtualCell(), pinned, className)}
    >
      <CellValue {...value} align={align} lines={lines} bordered={bordered} stopRow={stopRow}>
        {children}
      </CellValue>
    </AriaCell>
  );
}

/** A row's own actions, as medium IconButtons, 32px, at its end. A press in it never opens the row. */
function ActionsCell({ className, children }: { className?: string; children: ReactNode }) {
  const { bordered, columns, checkboxes, virtualized } = useContext(TableContext);
  const index = useContext(IndexContext);
  const t = tableStyles({ bordered });
  const s = grid({ bordered, align: "end" });
  return (
    <AriaCell {...placeOf(columns, index, checkboxes)} className={cn(s.cell(), s.actionsCell(), virtualized && s.virtualCell(), pinned, className)}>
      <div className={t.actions()} onClick={keepInside} onKeyDown={keepInside} {...stopRow}>
        {children}
      </div>
    </AriaCell>
  );
}

export type TableEmptyProps = { title: string; description?: string; icon?: PhosphorIcon };

/** What an empty table says, under its header: a title, a line and an icon. Pass it as Table.Body's
 *  empty. For actions too, an Empty state with variant="table". */
function Empty({ title, description, icon }: TableEmptyProps) {
  return (
    <EmptyState.Root variant="table">
      {icon ? <EmptyState.Icon icon={icon} /> : null}
      <EmptyState.Title>{title}</EmptyState.Title>
      {description ? <EmptyState.Description>{description}</EmptyState.Description> : null}
    </EmptyState.Root>
  );
}

/** Records in rows, as compound parts. */
export const Table = { Root, Header, HeaderCell, Body, Row, GroupRow, GroupHeader, Cell, ActionsCell, Empty, SectionHeader };

// The table's columns and rows from a list, for parts written as a collection.
export { AriaCollection as TableCollection };
