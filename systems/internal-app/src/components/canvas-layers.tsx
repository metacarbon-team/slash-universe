"use client";

// Canvas layers: what's on a canvas's board, as a tree. A row zooms the board to what it stands
// for; a row that holds rows folds. The whole tree is one Tab stop: the arrow keys move through it,
// Right and Left open and fold, Enter zooms. Built on React Aria's Tree.
//
//   CanvasLayers  a quiet label row, like "Layers" and "2 topics", then the tree
//   CanvasLayer   one row: a caret when it holds rows, an icon or a step number, the title, a
//                 count. Nest CanvasLayers in it for the rows it holds.
//
//   <CanvasLayers meta="2 topics" defaultExpandedKeys={["receipts", "submit"]}>
//     <CanvasLayer id="receipts" icon={<Rows />} title="Receipts" onAction={…}>
//       <CanvasLayer id="prototype" icon={<MonitorPlay />} title="Prototype" onAction={…} />
//       <CanvasLayer id="submit" icon={<FlowArrow />} title="Submit a receipt" count={4} onAction={…}>
//         <CanvasLayer id="start" index={1} title="Start" onAction={…} />
//       </CanvasLayer>
//     </CanvasLayer>
//   </CanvasLayers>

import { CaretRight } from "@phosphor-icons/react";
import { useId, type ReactNode } from "react";
import { Button, Tree, TreeItem, TreeItemContent, type TreeItemProps, type TreeProps } from "react-aria-components";
import { ariaFocusRing } from "../lib/styles";
import { tv } from "../lib/tv";

export const canvasLayersStyles = tv({
  slots: {
    base: "flex min-w-0 flex-col gap-0.5",
    header: "flex items-center justify-between gap-2 px-2 pb-1 text-label-12-medium text-tertiary",
    meta: "shrink-0 tabular-nums",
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
const s = canvasLayersStyles();

export type CanvasLayersProps = Omit<TreeProps<object>, "className" | "children" | "aria-label" | "aria-labelledby"> & {
  /** The quiet label over the tree, which names it. */
  label?: string;
  /** Quiet text at the end of the label row, like "2 topics". */
  meta?: ReactNode;
  /** Layer rows. */
  children: ReactNode;
  className?: string;
};

/** Rows run their own onAction. Without one here, React Aria folds a row that holds rows on press too. */
const noAction = () => {};

export function CanvasLayers({ label = "Layers", meta, className, children, onAction = noAction, ...props }: CanvasLayersProps) {
  const id = useId();
  return (
    <div className={s.base({ className })}>
      <p className={s.header()}>
        <span id={id}>{label}</span>
        {meta !== undefined ? <span className={s.meta()}>{meta}</span> : null}
      </p>
      <Tree aria-labelledby={id} className={s.tree()} onAction={onAction} {...props}>
        {children}
      </Tree>
    </div>
  );
}

export type CanvasLayerProps = Omit<TreeItemProps<object>, "className" | "children" | "textValue"> & {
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

export function CanvasLayer({ title, icon, index, count, children, className, ...props }: CanvasLayerProps) {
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
