"use client";

// Spreadsheet: a Table that works like a spreadsheet, as Slash's accounting views do. It looks like a
// bordered Table, rules between rows and columns, boxes always shown, and adds what a spreadsheet does:
// one active cell, moved with the arrows, Tab, Home and End; a range, with Shift or by dragging; copy
// and paste of a range as tab-separated text; Delete to clear; editing in place; and columns resized
// from their header's edge. Columns have fixed widths, so a value never moves a column.
//
//   <Spreadsheet.Root aria-label="Transactions in review">
//     <Spreadsheet.Header>
//       <Spreadsheet.SelectHeaderCell aria-label="Select all transactions" />
//       <Spreadsheet.HeaderCell pin="start" width={280}>To or from</Spreadsheet.HeaderCell>
//       <Spreadsheet.HeaderCell align="end" width={140}>Amount</Spreadsheet.HeaderCell>
//       <Spreadsheet.HeaderCell width={260}>QuickBooks account</Spreadsheet.HeaderCell>
//       <Spreadsheet.HeaderCell width={220}>Memo</Spreadsheet.HeaderCell>
//     </Spreadsheet.Header>
//     <Spreadsheet.Body>
//       <Spreadsheet.Row>
//         <Spreadsheet.SelectCell aria-label="Select Amazon" />
//         <Spreadsheet.Cell avatar={{ name: "Amazon", src }}>To Amazon</Spreadsheet.Cell>
//         <Spreadsheet.Cell align="end" numeric>-$5,786.94</Spreadsheet.Cell>
//         <Spreadsheet.ComboboxCell items={accounts} value={t.account} onValueChange={setAccount} placeholder="Select account" />
//         <Spreadsheet.InputCell value={t.memo} onValueChange={setMemo} placeholder="Add a memo" />
//       </Spreadsheet.Row>
//     </Spreadsheet.Body>
//   </Spreadsheet.Root>
//
// Spreadsheet.Cell shows a value, like Table.Cell, and can't be changed. InputCell is text, edited by
// typing, Enter, F2 or a double click. ComboboxCell picks from a list, opened by a click, Enter or typing,
// searchable. Both can carry a mark at the end, like how a value was filled, with a tooltip.

import { Combobox as Base } from "@base-ui/react/combobox";
import { CaretDown, Check, MagnifyingGlass, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { ListScroll } from "../lib/list-scroll";
import { floating, listIndicator, listItem, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import type { CheckboxControlProps } from "./checkbox";
import type { ComboboxOption } from "./combobox";
import { HtmlTable as Table, tableStyles, type TableCellProps, type TableHeaderCellProps, type TableRootProps, type TableRowProps } from "./html-table";
import { Tooltip } from "./tooltip";

export const spreadsheetStyles = tv({
  slots: {
    // Every cell that can be active. The active one draws a 2px focus outline inside its edges; a
    // range tints its cells. Both are drawn over the cell, so nothing moves.
    cell: [
      "relative outline-none select-none",
      "after:pointer-events-none after:absolute after:inset-0 after:z-[3]",
      "data-range:after:bg-focus/8",
      "data-active:after:outline-2 data-active:after:-outline-offset-2 data-active:after:outline-focus",
    ],
    // An editable cell's value fills the cell; the whole cell fills on hover and while its list is open.
    field: [
      "absolute inset-0 flex cursor-default items-center gap-2 px-4 text-left",
      "transition-colors duration-100 ease-out hover:bg-interactive-neutral-normal-hover hover:transition-none",
      "data-open:bg-interactive-neutral-prominent-hover",
    ],
    value: "min-w-0 flex-1 truncate text-neutral-prominent-default",
    // An empty cell says what goes in it, in the subtle color: the one place a value is subtle.
    placeholder: "min-w-0 flex-1 truncate text-neutral-subtle-default",
    caret: "size-icons-md shrink-0 text-neutral-normal-default transition-transform duration-200 ease-out in-data-open:rotate-180 motion-reduce:transition-none",
    // A mark at the end, in place of the caret: 24px, its 14px icon in the value's color.
    mark: [
      "relative z-[4] -me-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-normal-default",
      "hover:bg-interactive-neutral-normal-hover [&_svg]:size-icons-md",
    ],
    // Editing: a field over the cell, with the active outline.
    input: [
      "absolute inset-0 z-[4] w-full bg-surface-neutral px-4 typography-body-regular text-neutral-prominent-default",
      "outline-2 -outline-offset-2 outline-focus",
    ],
    popup: [floating, popupMotion, "flex max-h-[min(var(--available-height),22rem)] w-[max(var(--anchor-width),18rem)] flex-col overflow-hidden"],
    search: "flex h-10 shrink-0 items-center gap-2 border-b border-neutral-normal-default px-3",
    searchIcon: "size-icons-md shrink-0 text-neutral-subtle-default",
    searchInput: "min-w-0 flex-1 bg-transparent typography-body-regular text-neutral-prominent-default outline-none placeholder:text-neutral-subtle-default",
    // Scrolls in a ListScroll, which holds its padding.
    list: "flex flex-col outline-none",
    item: [listItem, "grid grid-cols-[1fr_0.75rem]"],
    itemLabel: "min-w-0 truncate",
    indicator: listIndicator,
    empty: "typography-body-regular text-neutral-subtle-default not-empty:px-2.5 not-empty:py-2",
    // A column's edge: drag to resize, double-click to reset. A 1px focus line shows on hover.
    resize: [
      "absolute top-0 -right-1 z-20 h-full w-2 cursor-col-resize touch-none",
      "after:absolute after:inset-y-1.5 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full",
      "hover:after:bg-focus data-resizing:after:bg-focus",
    ],
  },
});

const s = spreadsheetStyles();

type Pos = { row: number; col: number };

/** What the grid asks of a cell: its text to copy, and for an editable one, a way to set and edit it. */
type CellApi = { text?: () => string; set?: (text: string) => void; edit?: (initial?: string) => void };

type GridContextValue = {
  register: (el: HTMLElement, api: { current: CellApi }) => () => void;
  /** Moves the active cell from this one, after an edit: down after Enter, sideways after Tab. */
  move: (from: HTMLElement, rows: number, cols: number) => void;
};
const GridContext = createContext<GridContextValue>({ register: () => () => {}, move: () => {} });

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Registers a cell with the grid; the api object can change every render without registering again. */
function useCell(api: CellApi) {
  const ref = useRef<HTMLTableCellElement>(null);
  const current = useRef(api);
  current.current = api;
  const { register } = useContext(GridContext);
  useIsomorphicLayoutEffect(() => (ref.current ? register(ref.current, current) : undefined), [register]);
  return ref;
}

const isPrintable = (event: KeyboardEvent) => event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey;

/** Always double-line, 56px rows: there's no single-line spreadsheet. */
export type SpreadsheetRootProps = Omit<TableRootProps, "selection" | "bordered" | "lines">;

function Root({ className, children, ...props }: SpreadsheetRootProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const apis = useRef(new Map<HTMLElement, { current: CellApi }>());
  // The active cell, and the range's other corner: the same cell when there's no range.
  const [active, setActive] = useState<Pos | null>(null);
  const [end, setEnd] = useState<Pos | null>(null);
  const dragging = useRef(false);

  const grid = (): HTMLElement[][] => {
    const body = wrap.current?.querySelector("table")?.tBodies[0];
    return body ? [...body.rows].map((row) => [...row.querySelectorAll<HTMLElement>(":scope > [data-cell]")]) : [];
  };
  const posOf = (el: Element | null): Pos | null => {
    const cell = el?.closest<HTMLElement>("[data-cell]");
    if (!cell) return null;
    const cells = grid();
    for (let row = 0; row < cells.length; row++) {
      const col = cells[row]!.indexOf(cell);
      if (col >= 0) return { row, col };
    }
    return null;
  };
  const cellAt = (pos: Pos) => grid()[pos.row]?.[pos.col];
  const clamp = (pos: Pos): Pos => {
    const cells = grid();
    const row = Math.max(0, Math.min(cells.length - 1, pos.row));
    return { row, col: Math.max(0, Math.min((cells[row]?.length ?? 1) - 1, pos.col)) };
  };
  const rangeOf = (a: Pos | null, b: Pos | null) =>
    a && b ? { top: Math.min(a.row, b.row), bottom: Math.max(a.row, b.row), left: Math.min(a.col, b.col), right: Math.max(a.col, b.col) } : null;
  const inRange = () => {
    const range = rangeOf(active, end);
    if (!range) return [];
    const cells = grid();
    const out: { pos: Pos; el: HTMLElement }[] = [];
    for (let row = range.top; row <= range.bottom; row++)
      for (let col = range.left; col <= range.right; col++) {
        const el = cells[row]?.[col];
        if (el) out.push({ pos: { row, col }, el });
      }
    return out;
  };

  const go = (pos: Pos, extend = false) => {
    const next = clamp(pos);
    if (extend) setEnd(next);
    else {
      setActive(next);
      setEnd(next);
    }
    const el = cellAt(extend ? (active ?? next) : next);
    el?.focus({ preventScroll: true });
    cellAt(next)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  // The grid's state lives on the cells as attributes, so a cell re-rendering on its own keeps it.
  useIsomorphicLayoutEffect(() => {
    const range = rangeOf(active, end);
    const several = range && (range.top !== range.bottom || range.left !== range.right);
    grid().forEach((cells, row) =>
      cells.forEach((el, col) => {
        const isActive = active ? active.row === row && active.col === col : row === 0 && col === 0;
        el.tabIndex = isActive ? 0 : -1;
        el.toggleAttribute("data-active", Boolean(active) && isActive);
        const covered = several && row >= range.top && row <= range.bottom && col >= range.left && col <= range.right;
        el.toggleAttribute("data-range", Boolean(covered));
        el.setAttribute("aria-selected", String(Boolean(covered) || (Boolean(active) && isActive)));
      }),
    );
  });

  useEffect(() => {
    const stop = () => (dragging.current = false);
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  const context = useMemo<GridContextValue>(
    () => ({
      register: (el, api) => {
        apis.current.set(el, api);
        return () => apis.current.delete(el);
      },
      move: (from, rows, cols) => {
        const pos = posOf(from);
        if (pos) go({ row: pos.row + rows, col: pos.col + cols });
      },
    }),
    // posOf and go read the DOM and set state; they don't go stale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Keys on a cell itself: an editing field or an open list keeps its own.
  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    if (!target.matches("[data-cell]") || !wrap.current?.contains(target)) return;
    const pos = posOf(target);
    if (!pos) return;
    const from = event.shiftKey ? (end ?? pos) : pos;
    const far = event.metaKey || event.ctrlKey;
    const cells = grid();
    const api = apis.current.get(target)?.current;
    const step = (row: number, col: number, extend = event.shiftKey) => {
      event.preventDefault();
      go({ row, col }, extend);
    };
    switch (event.key) {
      case "ArrowUp":
        return step(far ? 0 : from.row - 1, from.col);
      case "ArrowDown":
        return step(far ? cells.length - 1 : from.row + 1, from.col);
      case "ArrowLeft":
        return step(from.row, far ? 0 : from.col - 1);
      case "ArrowRight":
        return step(from.row, far ? Infinity : from.col + 1);
      case "Home":
        return step(far ? 0 : from.row, 0);
      case "End":
        return step(far ? cells.length - 1 : from.row, Infinity);
      case "Tab": {
        const col = pos.col + (event.shiftKey ? -1 : 1);
        // At the row's ends, Tab leaves the grid.
        if (col < 0 || col >= (cells[pos.row]?.length ?? 0)) return;
        return step(pos.row, col, false);
      }
      case "Enter":
      case "F2":
        event.preventDefault();
        if (api?.edit) api.edit();
        else if (event.key === "Enter") go({ row: pos.row + (event.shiftKey ? -1 : 1), col: pos.col });
        return;
      case "Escape":
        if (end && active && (end.row !== active.row || end.col !== active.col)) {
          event.preventDefault();
          setEnd(active);
        }
        return;
      case "Delete":
      case "Backspace":
        event.preventDefault();
        for (const { el } of inRange()) apis.current.get(el)?.current.set?.("");
        return;
    }
    if (far && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setActive({ row: 0, col: 0 });
      setEnd({ row: cells.length - 1, col: Math.max(0, ...cells.map((r) => r.length - 1)) });
      return;
    }
    // Typing starts editing with what's typed, like a spreadsheet: it replaces the value.
    if (isPrintable(event) && api?.edit) {
      event.preventDefault();
      api.edit(event.key);
    }
  };

  const onMouseDown = (event: ReactMouseEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    if (event.button !== 0 || !wrap.current?.contains(target) || target.closest("input, [data-mark]")) return;
    const pos = posOf(target);
    if (!pos) return;
    // The grid moves focus itself, and a drag picks cells, not text.
    event.preventDefault();
    if (event.shiftKey && active) go(pos, true);
    else {
      go(pos);
      dragging.current = true;
    }
  };
  const onMouseOver = (event: ReactMouseEvent<HTMLTableElement>) => {
    if (!dragging.current) return;
    const pos = posOf(event.target as HTMLElement);
    if (pos && (pos.row !== end?.row || pos.col !== end?.col)) setEnd(pos);
  };
  const onDoubleClick = (event: ReactMouseEvent<HTMLTableElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
    if (cell && wrap.current?.contains(cell)) apis.current.get(cell)?.current.edit?.();
  };

  const textOf = (el: HTMLElement) => apis.current.get(el)?.current.text?.() ?? el.dataset.copy ?? el.innerText.split("\n")[0]?.trim() ?? "";

  // A range copies as rows of tab-separated values, so it pastes into another spreadsheet as cells.
  const onCopy = (event: ClipboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    if (!target.matches("[data-cell]")) return;
    const range = rangeOf(active, end);
    if (!range) return;
    event.preventDefault();
    const cells = grid();
    const lines: string[] = [];
    for (let row = range.top; row <= range.bottom; row++) {
      const values: string[] = [];
      for (let col = range.left; col <= range.right; col++) {
        const el = cells[row]?.[col];
        values.push(el ? textOf(el) : "");
      }
      lines.push(values.join("\t"));
    }
    event.clipboardData.setData("text/plain", lines.join("\n"));
  };

  // Pasted rows fill cells from the active one; one value pasted over a range fills all of it.
  // Cells that can't be changed are skipped.
  const onPaste = (event: ClipboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    if (!target.matches("[data-cell]") || !active) return;
    event.preventDefault();
    const rows = event.clipboardData
      .getData("text/plain")
      .replace(/\r/g, "")
      .replace(/\n$/, "")
      .split("\n")
      .map((line) => line.split("\t"));
    const cells = grid();
    const range = rangeOf(active, end)!;
    if (rows.length === 1 && rows[0]!.length === 1) {
      for (const { el } of inRange()) apis.current.get(el)?.current.set?.(rows[0]![0]!);
      return;
    }
    rows.forEach((values, r) =>
      values.forEach((value, c) => {
        const el = cells[range.top + r]?.[range.left + c];
        if (el) apis.current.get(el)?.current.set?.(value);
      }),
    );
    setEnd(clamp({ row: range.top + rows.length - 1, col: range.left + Math.max(...rows.map((v) => v.length)) - 1 }));
  };

  return (
    <GridContext.Provider value={context}>
      <div ref={wrap} className="contents">
        <Table.Root
          role="grid"
          aria-multiselectable
          lines="double"
          selection="always"
          bordered
          className={cn("table-fixed", className)}
          onKeyDown={onKeyDown}
          onMouseDown={onMouseDown}
          onMouseOver={onMouseOver}
          onDoubleClick={onDoubleClick}
          onCopy={onCopy}
          onPaste={onPaste}
          {...props}
        >
          {children}
        </Table.Root>
      </div>
    </GridContext.Provider>
  );
}

export type SpreadsheetHeaderCellProps = Omit<TableHeaderCellProps, "after" | "wrap"> & {
  /** The column's width in pixels, at the start. 160 by default. */
  width?: number;
  /** Lets people drag the column's edge to resize it, and double-click it to reset. On by default. */
  resizable?: boolean;
};

const MIN_WIDTH = 64;

function HeaderCell({ width: initial = 160, resizable = true, className, style, children, ...props }: SpreadsheetHeaderCellProps) {
  const [width, setWidth] = useState(initial);
  const [resizing, setResizing] = useState(false);
  const start = useRef({ x: 0, width: 0 });
  const handle = resizable ? (
    <span
      aria-hidden
      data-resizing={resizing || undefined}
      className={s.resize()}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={() => setWidth(initial)}
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, width };
        setResizing(true);
      }}
      onPointerMove={(event) => {
        if (resizing) setWidth(Math.max(MIN_WIDTH, Math.round(start.current.width + event.clientX - start.current.x)));
      }}
      onPointerUp={(event) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setResizing(false);
      }}
    />
  ) : null;
  return (
    <Table.HeaderCell className={cn("relative truncate", className)} style={{ ...style, width }} after={handle} {...props}>
      {children}
    </Table.HeaderCell>
  );
}

/** The header's box: picks every row. Always shown in a spreadsheet. Needs an aria-label. */
function SelectHeaderCell({ className, ...props }: CheckboxControlProps) {
  return <Table.SelectHeaderCell className={cn("w-10", className)} {...props} />;
}

/** A row's box. A click on it never activates a cell. Needs an aria-label. */
function SelectCell(props: CheckboxControlProps) {
  return <Table.SelectCell {...props} />;
}

/** A row: no onClick, since a click picks a cell. Open a record from a row action or the name cell. */
function Row(props: Omit<TableRowProps, "onClick">) {
  return <Table.Row {...props} />;
}

export type SpreadsheetCellProps = Omit<TableCellProps, "onClick" | "actionLabel"> & {
  /** What copying the cell gives, when its text isn't it, like the raw amount. */
  copyValue?: string;
};

/** A value that can't be changed here, like who a transaction was to or its amount. Takes Table.Cell's visuals. */
function Cell({ copyValue, className, ...props }: SpreadsheetCellProps) {
  return <Table.Cell role="gridcell" data-cell="" data-copy={copyValue} className={s.cell({ className })} {...props} />;
}

export type SpreadsheetMark = {
  /** A Phosphor icon, like Sparkle for a value AI filled in or Link for one a rule filled in. */
  icon: PhosphorIcon;
  /** What it means and what a click does, in the tooltip: "AI-coded. Click to create a mapping." */
  label: string;
  onClick?: () => void;
};

function Mark({ mark }: { mark: SpreadsheetMark }) {
  const Icon = mark.icon;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>
        <button
          type="button"
          tabIndex={-1}
          data-mark=""
          aria-label={mark.label}
          className={s.mark()}
          onClick={(event) => {
            event.stopPropagation();
            mark.onClick?.();
          }}
        >
          <Icon aria-hidden />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Popup>{mark.label}</Tooltip.Popup>
    </Tooltip.Root>
  );
}

type EditableCellProps = {
  align?: "start" | "end";
  /** Shown in the subtle color while the cell is empty, like "Select account". */
  placeholder?: string;
  /** A mark at the end, in place of the caret: how the value was filled, with a tooltip. */
  mark?: SpreadsheetMark;
  /** Can't be edited or cleared, though it can be active and copied. */
  readOnly?: boolean;
  className?: string;
};

export type SpreadsheetInputCellProps = EditableCellProps & {
  /** The text, controlled. */
  value?: string;
  /** The text it starts with, uncontrolled. */
  defaultValue?: string;
  /** Called with the new text when an edit is committed, a paste lands or the cell is cleared. */
  onValueChange?: (value: string) => void;
};

/** A value that's controlled when `value` is passed, and kept in the cell otherwise. */
function useValue<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(defaultValue);
  const current = value !== undefined ? value : own;
  return [
    current,
    (next: T) => {
      setOwn(next);
      onChange?.(next);
    },
  ] as const;
}

/** Text, edited in place: typing replaces it; Enter, F2 or a double click edits it. Enter commits and
 *  moves down, Tab commits and moves sideways, Esc cancels. */
function InputCell({ value: valueProp, defaultValue = "", onValueChange: onChange, placeholder, mark, readOnly, align, className }: SpreadsheetInputCellProps) {
  const [value, onValueChange] = useValue(valueProp, defaultValue, onChange);
  const [draft, setDraft] = useState<string | null>(null);
  const { move } = useContext(GridContext);
  const ref = useCell({
    text: () => value,
    set: readOnly ? undefined : onValueChange,
    edit: readOnly ? undefined : (initial) => setDraft(initial ?? value),
  });
  const finish = (commit: boolean, rows = 0, cols = 0) => {
    if (draft === null) return;
    if (commit && draft !== value) onValueChange(draft);
    setDraft(null);
    const cell = ref.current;
    if (!cell) return;
    if (rows || cols) move(cell, rows, cols);
    else cell.focus();
  };
  const end = align === "end";
  return (
    <td ref={ref} role="gridcell" data-cell="" className={tableStyles({ bordered: true }).cell({ className: s.cell({ className }) })}>
      <div className={cn(s.field(), end && "justify-end text-right")}>
        <span className={value ? s.value() : s.placeholder()}>{value || placeholder}</span>
        {mark ? <Mark mark={mark} /> : null}
      </div>
      {draft !== null ? (
        <input
          autoFocus
          value={draft}
          aria-label={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => finish(true)}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Enter") {
              event.preventDefault();
              finish(true, event.shiftKey ? -1 : 1);
            } else if (event.key === "Tab") {
              event.preventDefault();
              finish(true, 0, event.shiftKey ? -1 : 1);
            } else if (event.key === "Escape") {
              event.preventDefault();
              finish(false);
            }
          }}
          className={cn(s.input(), end && "text-right")}
        />
      ) : null}
    </td>
  );
}

export type SpreadsheetComboboxCellProps = EditableCellProps & {
  /** The options, `{ value, label }`, like Combobox's. */
  items: ComboboxOption[];
  /** The picked option's value, or null for none. Controlled. */
  value?: string | null;
  /** The value it starts with, uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** What to search for in the list, like "Search accounts". */
  searchPlaceholder?: string;
  /** Shown when nothing matches the search. Say what was searched: "No accounts match". */
  empty?: ReactNode;
};

/** A pick from a list, like an account: a click, Enter or typing opens it, searchable, under the cell.
 *  A paste picks the option whose label or value matches. */
function ComboboxCell({ items, value: valueProp, defaultValue = null, onValueChange: onChange, placeholder, searchPlaceholder = "Search", empty = "No matches", mark, readOnly, className }: SpreadsheetComboboxCellProps) {
  const [value, onValueChange] = useValue(valueProp, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // What's typed to open the list, held until its search field has focus, so quick typing isn't lost.
  // It goes in as real input, so the list filters and highlights the first match as it does for typing.
  const typed = useRef<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open || typed.current === null) return;
    const frame = requestAnimationFrame(() => {
      const input = search.current;
      if (input) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, typed.current);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      typed.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);
  const collection = useMemo(() => Base.createItems<ComboboxOption, string>(items, { getValue: (o) => o.value, getLabel: (o) => o.label }), [items]);
  const label = items.find((o) => o.value === value)?.label;
  // Letters that opened the list don't highlight a match, so Enter with none highlighted picks the first one.
  const highlighted = useRef<string | undefined>(undefined);
  const ref = useCell({
    text: () => label ?? "",
    set: readOnly
      ? undefined
      : (text) => {
          if (!text) return onValueChange(null);
          const match = items.find((o) => o.label.toLowerCase() === text.trim().toLowerCase() || o.value === text.trim());
          if (match) onValueChange(match.value);
        },
    edit: readOnly
      ? undefined
      : (initial) => {
          typed.current = (open || typed.current !== null ? (typed.current ?? query) : "") + (initial ?? "");
          setOpen(true);
        },
  });
  // A press on the cell while the list is open closes it, as a press outside the list, before the
  // cell's own handlers run; the click that follows mustn't open it again.
  const pressClosed = useRef(false);
  const close = () => {
    setOpen(false);
    setQuery("");
    requestAnimationFrame(() => ref.current?.focus());
  };
  return (
    <td ref={ref} role="gridcell" data-cell="" className={tableStyles({ bordered: true }).cell({ className: s.cell({ className }) })}>
      <div
        data-open={open || undefined}
        className={s.field()}
        onClick={() => {
          if (pressClosed.current) {
            pressClosed.current = false;
            return;
          }
          if (open) return close();
          if (!readOnly && !open) {
            setQuery("");
            setOpen(true);
          }
        }}
      >
        <span className={label ? s.value() : s.placeholder()}>{label ?? placeholder}</span>
        {mark ? <Mark mark={mark} /> : readOnly ? null : <CaretDown aria-hidden className={s.caret()} />}
      </div>
      <Base.Root<string, false, ComboboxOption>
        items={collection}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          close();
        }}
        open={open}
        onOpenChange={(next, details) => {
          if (next) return setOpen(true);
          pressClosed.current = details.reason === "outside-press" && Boolean(ref.current?.contains(details.event?.target as Node | null));
          close();
        }}
        inputValue={query}
        onInputValueChange={setQuery}
        onItemHighlighted={(next) => (highlighted.current = next)}
        autoHighlight
      >
        <Base.Portal>
          <Base.Positioner anchor={ref} align="start" sideOffset={4} className="z-50 outline-none">
            <Base.Popup className={s.popup()} finalFocus={false}>
              <div className={s.search()}>
                <MagnifyingGlass aria-hidden className={s.searchIcon()} />
                <Base.Input
                  ref={search}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || highlighted.current !== undefined) return;
                    const q = query.trim().toLowerCase();
                    const first = items.find((o) => !o.disabled && o.label.toLowerCase().includes(q));
                    if (!first) return;
                    event.preventDefault();
                    onValueChange(first.value);
                    close();
                  }}
                  placeholder={searchPlaceholder} className={s.searchInput()} />
              </div>
              <Base.Empty className={s.empty()}>{empty}</Base.Empty>
              <ListScroll>
                <Base.List className={s.list()}>
                  {(option: ComboboxOption) => (
                    <Base.Item key={option.value} value={option.value} disabled={option.disabled} className={s.item()}>
                      <span className={s.itemLabel()}>{option.label}</span>
                      <Base.ItemIndicator className={s.indicator()}>
                        <Check aria-hidden />
                      </Base.ItemIndicator>
                    </Base.Item>
                  )}
                </Base.List>
              </ListScroll>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </td>
  );
}

/** A row's own actions at its end, as in a Table: medium IconButtons. Not a cell the grid moves to. */
function ActionsCell(props: ComponentPropsWithoutRef<"td">) {
  return <Table.ActionsCell {...props} />;
}

/** A spreadsheet, as compound parts. Header and Body are Table's. */
export const Spreadsheet = {
  Root,
  Header: Table.Header,
  HeaderCell,
  SelectHeaderCell,
  Body: Table.Body,
  Row,
  Cell,
  InputCell,
  ComboboxCell,
  SelectCell,
  ActionsCell,
  Empty: Table.Empty,
};
