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

import { useContext, useId, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode, type RefObject } from "react";
import { tv } from "../lib/tv";
import { Badge } from "./badge";
import { ListContext, type ListItemSize, type ListItemVariant } from "./list-item";

export const listStyles = tv({
  slots: {
    root: "flex min-w-0 flex-col",
    group: "flex min-w-0 flex-col pt-4 first:pt-0",
    // A group with a pill lays out in the list itself, so its header sticks to the whole list, as
    // Table's date dividers do, rather than being pushed off at the end of its own rows.
    groupContents: "contents",
    groupTitle: "pb-1 typography-caption-medium text-neutral-subtle-default",
    // A date divider, as Table's GroupRow: a neutral sm Badge in a 40px row, as Slash's transactions show a day. No fill of its
    // own: stuck at the top of what scrolls, it floats over the rows, until the next one slides over it.
    groupPill: [
      "sticky top-0 z-10 flex h-10 items-center justify-between gap-4 typography-caption-medium text-neutral-subtle-default",
      "mt-2 [li:first-child>&]:mt-0",
    ],
    groupList: "flex min-w-0 flex-col",
  },
  variants: {
    // The header's text lines up with its items' text.
    variant: {
      inset: {},
      // Out to its container's edges, by the container's --inset-x; the headers keep that much inside.
      flush: { root: "mx-[calc(var(--bleed-x,0px)*-1)]", groupTitle: "px-[var(--inset-x,1.5rem)]", groupPill: "px-[var(--inset-x,1.5rem)]" },
    },
  },
  defaultVariants: { variant: "inset" },
});

export type ListRootProps = ComponentPropsWithoutRef<"ul"> & {
  /** Every item's size: sm, md or lg. md by default. */
  size?: ListItemSize;
  /** Inset, the default: the text lines up with what's around the list, each row's fill reaching 8px past it. Flush: fills edge to edge, the text 24px in, for a list that fills a panel or a card. In a Card, Dialog, Drawer or Popover it bleeds out to the edges by the container's padding, and its text keeps that padding, in line with the header. */
  variant?: ListItemVariant;
  /** A subtle line between items, in line with their text; none after the last of a group. */
  dividers?: boolean;
};

/**
 * Date dividers stick at the top of what scrolls the list, one over another, the newest on top. The
 * stuck one stays put and the next slides over it: the stuck one is hidden from the incoming pill's
 * top edge down, as if under it, as Table's date dividers do. Measured on every scroll, so it never lags.
 */
function useStackedPills(ref: RefObject<HTMLUListElement | null>) {
  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const headers = () => Array.from(list.querySelectorAll<HTMLElement>('[data-slot="list-group-header"][data-sticky]'));
    if (!headers().length) return;
    let scroller: HTMLElement | null = list.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const update = () => {
      // A header that stopped being a date divider keeps no clip.
      for (const plain of list.querySelectorAll<HTMLElement>('[data-slot="list-group-header"]:not([data-sticky])')) plain.style.clipPath = "";
      const all = headers();
      for (let i = 0; i < all.length; i++) {
        const header = all[i];
        const next = all[i + 1];
        if (!next) {
          header.style.clipPath = "";
          continue;
        }
        const top = header.getBoundingClientRect().top;
        const pill = next.firstElementChild as HTMLElement | null;
        const nextPillTop = next.getBoundingClientRect().top + (pill?.offsetTop ?? 0);
        const covered = Math.max(0, top + header.offsetHeight - nextPillTop);
        header.style.clipPath = covered ? `inset(0 0 ${covered}px 0)` : "";
      }
    };
    update();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });
}

/** The list. Holds List items, or Groups of them. */
function Root({ size = "md", variant = "inset", dividers = false, className, ...props }: ListRootProps) {
  const ref = useRef<HTMLUListElement>(null);
  useStackedPills(ref);
  return (
    <ListContext.Provider value={{ size, variant, dividers }}>
      <ul ref={ref} data-slot="list" data-variant={variant} className={listStyles({ variant }).root({ className })} {...props} />
    </ListContext.Provider>
  );
}

export type ListGroupProps = Omit<ComponentPropsWithoutRef<"li">, "title"> & {
  /** What the items under it share, in sentence case: "Today", "December 14, 2026", "Virtual cards". */
  title: ReactNode;
  /** Something at the header's end, like a day's total. */
  meta?: ReactNode;
  /** Makes the header a date divider, as Table's GroupRow: the title in a neutral Badge that sticks to the top while the list scrolls, the next one sliding over it. Use it for every group in a list, or none. */
  pill?: boolean;
};

/** Items under a header, like a day's transactions. 16px above it, none above the first. */
function Group({ title, meta, pill = false, className, children, ...props }: ListGroupProps) {
  const variant = useContext(ListContext)?.variant ?? "inset";
  const s = listStyles({ variant });
  const id = useId();
  return (
    <li data-slot="list-group" className={pill ? s.groupContents({ className }) : s.group({ className })} {...props}>
      <div id={id} data-slot="list-group-header" data-sticky={pill ? "" : undefined} className={pill ? s.groupPill() : s.groupTitle({ className: meta != null ? "flex items-baseline justify-between gap-4" : undefined })}>
        {pill ? (
          <Badge color="neutral" size="sm">
            {title}
          </Badge>
        ) : (
          <span>{title}</span>
        )}
        {meta != null ? <span className="shrink-0 tabular-nums">{meta}</span> : null}
      </div>
      <ul aria-labelledby={id} className={s.groupList()}>
        {children}
      </ul>
    </li>
  );
}

export const List = { Root, Group };
