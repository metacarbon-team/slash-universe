"use client";

// Page list: a canvas's pages, one picked. The board shows the picked page; picking another shows
// that one. Rows look like Layers' rows, so the two panels read as one column. The list is one Tab
// stop: the arrow keys move through it and pick as they go. Built on React Aria's ListBox, with
// single selection that can't be emptied.
//
//   PageList      a quiet label row, like "Pages" and "4", then the rows
//   PageListItem  one row: an icon for the kind of page, its title, a quiet count of its frames
//
//   <PageList selectedKey={page} onSelectionChange={setPage} meta={4}>
//     <PageListItem id="web" icon={<Browser />} title="Web" count={19} />
//     <PageListItem id="components" icon={<Cube />} title="Components" count={14} />
//   </PageList>

import { useId, type ReactNode } from "react";
import { ListBox, ListBoxItem, type Key, type ListBoxItemProps } from "react-aria-components";
import { ariaFocusRing } from "../lib/styles";
import { tv } from "../lib/tv";

export const pageListStyles = tv({
  slots: {
    base: "flex min-w-0 flex-col gap-0.5",
    header: "flex items-center justify-between gap-2 px-2 pb-1 text-label-12-medium text-tertiary",
    meta: "shrink-0 tabular-nums",
    list: "flex flex-col gap-0.5 outline-none",
    row: [
      "flex h-control-sm cursor-default items-center gap-2 rounded-sm px-2 text-label-14 text-secondary transition outline-none select-none",
      "data-hovered:bg-tertiary data-hovered:text-primary data-pressed:bg-muted",
      // The picked page: a fill and primary text, like a picked item in a sidebar.
      "data-selected:bg-tertiary data-selected:text-label-14-medium data-selected:text-primary",
      ariaFocusRing,
    ],
    icon: "flex shrink-0 text-inherit [&>svg]:size-icon-md",
    title: "min-w-0 flex-1 truncate",
    count: "shrink-0 text-label-12-medium text-tertiary tabular-nums",
  },
});
const s = pageListStyles();

export type PageListProps = {
  /** The page the board shows. */
  selectedKey: Key;
  /** Called with the page someone picked. */
  onSelectionChange: (key: Key) => void;
  /** The quiet label over the list, which names it. */
  label?: string;
  /** Quiet text at the end of the label row, like how many pages there are. */
  meta?: ReactNode;
  /** PageListItem rows. */
  children: ReactNode;
  className?: string;
};

export function PageList({ selectedKey, onSelectionChange, label = "Pages", meta, children, className }: PageListProps) {
  const id = useId();
  return (
    <div className={s.base({ className })}>
      <p className={s.header()}>
        <span id={id}>{label}</span>
        {meta !== undefined ? <span className={s.meta()}>{meta}</span> : null}
      </p>
      <ListBox
        aria-labelledby={id}
        className={s.list()}
        selectionMode="single"
        disallowEmptySelection
        selectionBehavior="replace"
        selectedKeys={[selectedKey]}
        onSelectionChange={(keys) => {
          const [next] = keys === "all" ? [] : [...keys];
          if (next !== undefined && next !== selectedKey) onSelectionChange(next);
        }}
      >
        {children}
      </ListBox>
    </div>
  );
}

export type PageListItemProps = Omit<ListBoxItemProps<object>, "className" | "children" | "textValue"> & {
  /** The page's name. Also what typing a letter finds. */
  title: string;
  /** The icon for the kind of page, like a browser window for screens or a cube for components. */
  icon?: ReactNode;
  /** A quiet count at the end, like how many frames the page has. */
  count?: number;
  className?: string;
};

export function PageListItem({ title, icon, count, className, ...props }: PageListItemProps) {
  return (
    <ListBoxItem textValue={title} className={s.row({ className })} {...props}>
      {icon ? (
        <span className={s.icon()} aria-hidden>
          {icon}
        </span>
      ) : null}
      <span className={s.title()}>{title}</span>
      {count !== undefined ? <span className={s.count()}>{count}</span> : null}
    </ListBoxItem>
  );
}
