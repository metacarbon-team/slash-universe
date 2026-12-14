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

import { createContext, useContext, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const tableStyles = tv({
  slots: {
    scroll: "w-full overflow-x-auto",
    table: "w-full min-w-fit border-collapse bg-surface-neutral",
    headerRow: "border-b border-neutral-normal-default bg-surface-neutral typography-caption-medium text-neutral-normal-default",
    headerCell: "px-4 py-2 text-left whitespace-nowrap",
    row: "bg-surface-neutral typography-body-regular text-neutral-normal-default transition-colors duration-100 ease-out hover:bg-surface-subtle hover:transition-none",
    // One line per cell, as in Slash's table views; a table wider than its space scrolls sideways.
    cell: "px-4 text-left whitespace-nowrap",
    empty: "px-4 py-16 text-center",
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
  },
  defaultVariants: { rowHeight: "default", bordered: false },
});

type TableVariants = VariantProps<typeof tableStyles>;
const TableContext = createContext<Pick<TableVariants, "rowHeight" | "bordered">>({});

export type TableRootProps = ComponentPropsWithoutRef<"table"> & Pick<TableVariants, "rowHeight" | "bordered">;

function Root({ rowHeight, bordered, className, children, ...props }: TableRootProps) {
  const s = tableStyles({ rowHeight, bordered });
  return (
    <TableContext.Provider value={{ rowHeight, bordered }}>
      <div className={s.scroll()}>
        <table className={s.table({ className })} {...props}>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

/** The header row. Its children are Table.HeaderCell. */
function Header({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <thead>
      <tr className={tableStyles().headerRow({ className })}>{children}</tr>
    </thead>
  );
}

function HeaderCell({ align, className, children, ...props }: ComponentPropsWithoutRef<"th"> & { align?: "start" | "end" | "center" }) {
  const { bordered } = useContext(TableContext);
  return (
    <th scope="col" className={tableStyles({ bordered, align }).headerCell({ className })} {...props}>
      {children}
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
  const onKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (onClick && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onClick();
    }
  };
  return (
    <tr
      tabIndex={clickable ? 0 : undefined}
      aria-selected={clickable ? Boolean(selected) : undefined}
      data-selected={selected || undefined}
      onClick={onClick}
      onKeyDown={clickable ? onKeyDown : undefined}
      className={tableStyles({ rowHeight, bordered, clickable, selected: Boolean(selected) }).row({ className })}
      {...props}
    >
      {children}
    </tr>
  );
}

function Cell({ align, numeric, className, children, ...props }: ComponentPropsWithoutRef<"td"> & { align?: "start" | "end" | "center"; numeric?: boolean }) {
  const { bordered } = useContext(TableContext);
  return (
    <td className={tableStyles({ bordered, align, numeric }).cell({ className })} {...props}>
      {children}
    </td>
  );
}

/** A row that says there's nothing to show, across every column. */
function Empty({ colSpan, title, description }: { colSpan: number; title: string; description?: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className={tableStyles().empty()}>
        <p className="typography-body-medium text-neutral-prominent-default">{title}</p>
        {description ? <p className="mt-1 typography-caption-regular text-neutral-subtle-default">{description}</p> : null}
      </td>
    </tr>
  );
}

/** Records in rows, as compound parts. */
export const Table = { Root, Header, HeaderCell, Body, Row, Cell, Empty };
