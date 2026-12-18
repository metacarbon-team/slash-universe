"use client";

// Layers: what's on a canvas's board, as a tree. A row zooms the board to what it stands
// for; a row that holds rows folds. The whole tree is one Tab stop: the arrow keys move through it,
// Right and Left open and fold, Enter zooms. Built on React Aria's Tree.
//
//   Layers  a quiet label row, "Layers", then the tree. Given every row that holds rows, the label
//           row ends in one toggle that folds them all, or opens them all once all are folded.
//   Layer   one row: a caret when it holds rows, an icon or a step number, the title, a
//           count. Nest Layers in it for the rows it holds.
//
//   <Layers foldable={["receipts", "submit"]} defaultExpandedKeys={["receipts", "submit"]}>
//     <Layer id="receipts" icon={<Rows />} title="Receipts" onAction={…}>
//       <Layer id="prototype" icon={<MonitorPlay />} title="Prototype" onAction={…} />
//       <Layer id="submit" icon={<FlowArrow />} title="Submit a receipt" count={4} onAction={…}>
//         <Layer id="start" index={1} title="Start" onAction={…} />
//       </Layer>
//     </Layer>
//   </Layers>

import { CaretDoubleDown, CaretDoubleUp, CaretRight } from "@phosphor-icons/react";
import { useId, useState, type ReactNode } from "react";
import { Button, Tree, TreeItem, TreeItemContent, type Key, type TreeItemProps, type TreeProps } from "react-aria-components";
import { IconButton } from "./icon-button";
import { ScrollArea } from "./scroll-area";
import { ariaFocusRing } from "../lib/styles";
import { tv } from "../lib/tv";

export const layersStyles = tv({
  slots: {
    // In a column that limits its height, the label row stays put and only the tree scrolls, with no
    // scrollbar and faded edges. Anywhere else it grows with its rows.
    base: "flex min-h-0 min-w-0 flex-1 flex-col gap-0.5",
    header: "flex shrink-0 items-center justify-between gap-2 px-2 pb-1 text-label-12-medium text-tertiary",
    // The toggle doesn't make the row taller, and lines up with the rows' counts.
    toggle: "-my-1 -mr-1",
    tree: "flex flex-col gap-0.5 outline-none",
    // Each level sits 16px further in, from 4px. Top-level rows are the groups: medium, primary.
    row: [
      "group/layer flex h-control-sm cursor-default items-center rounded-sm pr-2 pl-[calc((var(--tree-item-level)-1)*--spacing(4)+--spacing(1))]",
      "text-label-14 text-secondary transition select-none data-hovered:bg-tertiary data-hovered:text-primary data-pressed:bg-muted",
      "data-[level=1]:text-label-14-medium data-[level=1]:text-primary",
      ariaFocusRing,
    ],
    caret: "mr-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm text-tertiary outline-none data-hovered:text-primary",
    caretIcon: "size-icon-sm transition-transform duration-(--duration-base) group-data-expanded/layer:rotate-90 motion-reduce:transition-none",
    icon: "mr-2 flex shrink-0 text-inherit [&>svg]:size-icon-md",
    index: "mr-2 flex w-icon-md shrink-0 justify-center text-label-12-medium tabular-nums",
    title: "min-w-0 flex-1 truncate",
    count: "ml-2 shrink-0 text-label-12-medium text-tertiary tabular-nums",
  },
});
const s = layersStyles();

export type LayersProps = Omit<TreeProps<object>, "className" | "children" | "aria-label" | "aria-labelledby"> & {
  /** The quiet label over the tree, which names it. */
  label?: string;
  /**
   * Every row that holds rows. Given, the label row ends in one toggle: Collapse all while any of
   * them is open, Expand all once all are folded.
   */
  foldable?: readonly Key[] | ReadonlySet<Key>;
  /** Layer rows. */
  children: ReactNode;
  className?: string;
};

/** Rows run their own onAction. Without one here, React Aria folds a row that holds rows on press too. */
const noAction = () => {};

export function Layers({
  label = "Layers",
  foldable,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  className,
  children,
  onAction = noAction,
  ...props
}: LayersProps) {
  const id = useId();
  // Open rows are kept here unless the page keeps them, so the toggle knows what's open either way.
  const [ownKeys, setOwnKeys] = useState<Iterable<Key>>(() => defaultExpandedKeys ?? []);
  const open = new Set(expandedKeys ?? ownKeys);
  const setOpen = (keys: Set<Key>) => {
    if (expandedKeys === undefined) setOwnKeys(keys);
    onExpandedChange?.(keys);
  };
  const parents = foldable ? [...foldable] : [];
  const anyOpen = parents.some((key) => open.has(key));
  return (
    <div className={s.base({ className })}>
      <div className={s.header()}>
        <span id={id}>{label}</span>
        {parents.length ? (
          <IconButton
            size="xs"
            variant="ghost"
            className={s.toggle()}
            icon={anyOpen ? <CaretDoubleUp /> : <CaretDoubleDown />}
            label={anyOpen ? "Collapse all" : "Expand all"}
            onClick={() => setOpen(anyOpen ? new Set() : new Set(parents))}
          />
        ) : null}
      </div>
      {/* The tree is the one Tab stop; it scrolls a focused row into view itself. */}
      <ScrollArea fade scrollbar={false} focusable={false}>
        <Tree aria-labelledby={id} className={s.tree()} onAction={onAction} expandedKeys={open} onExpandedChange={setOpen} {...props}>
          {children}
        </Tree>
      </ScrollArea>
    </div>
  );
}

export type LayerProps = Omit<TreeItemProps<object>, "className" | "children" | "textValue"> & {
  /** What the row stands for. Also what typing a letter finds. */
  title: string;
  /** The icon for the kind of row, like a topic or a flow. */
  icon?: ReactNode;
  /** A step's number, from 1, in place of an icon. */
  index?: number;
  /** A quiet count at the end, like a flow's steps. */
  count?: number;
  /** The Layer rows this one holds. */
  children?: ReactNode;
  className?: string;
};

export function Layer({ title, icon, index, count, children, className, ...props }: LayerProps) {
  return (
    <TreeItem textValue={title} className={s.row({ className })} {...props}>
      <TreeItemContent>
        {({ hasChildItems }) => (
          <>
            {/* React Aria names the caret Expand or Collapse and keeps it out of the tab order. */}
            {hasChildItems ? (
              <Button slot="chevron" className={s.caret()}>
                <CaretRight weight="bold" className={s.caretIcon()} />
              </Button>
            ) : (
              <span className={s.caret()} aria-hidden />
            )}
            {index !== undefined ? (
              <span className={s.index()}>{index}</span>
            ) : icon ? (
              <span className={s.icon()} aria-hidden>
                {icon}
              </span>
            ) : null}
            <span className={s.title()}>{title}</span>
            {count !== undefined ? <span className={s.count()}>{count}</span> : null}
          </>
        )}
      </TreeItemContent>
      {children}
    </TreeItem>
  );
}
