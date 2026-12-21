"use client";

// List: List items one under another, like recent transactions on Home, a card's redemptions or a
// person's chats. It sets its items' size and edge, draws dividers between them if asked, and groups
// them under headers, like a day. A real ul, each item an li. For records compared column by column,
// sorted or selected in bulk, use a Table.
//
//   <List.Root dividers>
//     <List.Group title="Today">
//       {today.map((tx) => (
//         <ListItem.Root key={tx.id} onClick={() => open(tx.id)}>…</ListItem.Root>
//       ))}
//     </List.Group>
//     <List.Group title="Yesterday">…</List.Group>
//   </List.Root>

import { useContext, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { Badge } from "./badge";
import { ListContext, type ListItemSize, type ListItemVariant } from "./list-item";

export const listStyles = tv({
  slots: {
    root: "flex min-w-0 flex-col",
    group: "flex min-w-0 flex-col pt-4 first:pt-0",
    groupTitle: "pb-1 typography-caption-medium text-neutral-subtle-default",
    // A pill title: a neutral sm Badge, as Slash's transactions show a day. It sticks to the top of
    // whatever scrolls the list, on the panel's surface, until the next day's pill pushes it off.
    groupPill: "sticky top-0 z-10 flex items-center justify-between gap-4 bg-surface-neutral py-2 typography-caption-medium text-neutral-subtle-default",
    groupList: "flex min-w-0 flex-col",
    // Under a stuck pill: rows fade out into the strip's surface. Shown only while it's stuck.
    groupFade: "pointer-events-none absolute inset-x-0 top-full h-4 bg-linear-to-b from-surface-neutral to-transparent opacity-0 transition-opacity duration-100",
  },
  variants: {
    // The header's text lines up with its items' text.
    variant: {
      inset: {},
      flush: { groupTitle: "px-6", groupPill: "px-6" },
    },
  },
  defaultVariants: { variant: "inset" },
});

export type ListRootProps = ComponentPropsWithoutRef<"ul"> & {
  /** Every item's size: sm, md or lg. md by default. */
  size?: ListItemSize;
  /** Inset, the default: the text lines up with what's around the list, each row's fill reaching 8px past it. Flush: fills edge to edge, the text 24px in, for a list that fills a panel or a card. */
  variant?: ListItemVariant;
  /** A subtle line between items, in line with their text; none after the last of a group. */
  dividers?: boolean;
};

/** The list. Holds List items, or Groups of them. */
function Root({ size = "md", variant = "inset", dividers = false, className, ...props }: ListRootProps) {
  return (
    <ListContext.Provider value={{ size, variant, dividers }}>
      <ul data-slot="list" className={listStyles({ variant }).root({ className })} {...props} />
    </ListContext.Provider>
  );
}

export type ListGroupProps = Omit<ComponentPropsWithoutRef<"li">, "title"> & {
  /** What the items under it share, in sentence case: "Today", "December 14, 2026", "Virtual cards". */
  title: ReactNode;
  /** Something at the header's end, like a day's total. */
  meta?: ReactNode;
  /** The title in a neutral pill, like the dates in Slash's transactions, that sticks to the top while the list scrolls. Use it for every group in a list, or none. */
  pill?: boolean;
};

/** Items under a header, like a day's transactions. 16px above it, none above the first. */
function Group({ title, meta, pill = false, className, children, ...props }: ListGroupProps) {
  const variant = useContext(ListContext)?.variant ?? "inset";
  const s = listStyles({ variant });
  const id = useId();
  return (
    <li data-slot="list-group" className={s.group({ className: cn(pill && "pt-2", className) })} {...props}>
      <div id={id} data-slot="list-group-header" data-sticky={pill ? "" : undefined} className={pill ? s.groupPill() : s.groupTitle({ className: meta ? "flex items-baseline justify-between gap-4" : undefined })}>
        {pill ? (
          <>
            <Badge color="neutral" size="sm">
              {title}
            </Badge>
            <span aria-hidden data-slot="list-group-header-fade" className={s.groupFade()} />
          </>
        ) : (
          <span>{title}</span>
        )}
        {meta ? <span className="shrink-0 tabular-nums">{meta}</span> : null}
      </div>
      <ul aria-labelledby={id} className={s.groupList()}>
        {children}
      </ul>
    </li>
  );
}

export const List = { Root, Group };
