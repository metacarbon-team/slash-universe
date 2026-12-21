"use client";

// Avatar group: who's here, as a row of overlapping square avatars, like the people with a canvas
// open. Up to `max` avatars, 4 by default; past that the rest become +N, which lists everyone. Each avatar names its
// person in a tooltip, with a quiet second line, like the page they're on. Visual only: the page
// works out who's here and passes the list in.
//
//   <AvatarGroup label="In this canvas" people={[{ id: "u1", name: "Priya Nair", detail: "Viewing Web" }, { id: "me", name: "Sam S", you: true }]} />

import type { ComponentProps, ReactNode } from "react";
import { cn, tv } from "../lib/tv";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Popover, PopoverPopup, PopoverTrigger } from "./popover";
import { Tooltip } from "./tooltip";

export const avatarGroupStyles = tv({
  slots: {
    row: "flex shrink-0 items-center",
    // 24px squares, each 2px over the one before (a 22px step), with a 2px ring in the panel's fill so they part.
    slot: [
      "relative -ml-0.5 inline-flex size-6 shrink-0 rounded-sm ring-2 ring-(--background-color-primary) outline-none first:ml-0",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    ],
    avatar: "size-6 rounded-sm text-label-10-medium",
    // In the background: lighter initials, a faded photo. The ring stays solid.
    away: "text-disabled [&_img]:opacity-40",
    more: "cursor-pointer items-center justify-center bg-muted text-label-10-medium text-secondary tabular-nums transition hover:bg-selected data-popup-open:bg-selected",
    tipName: "block",
    tipDetail: "block text-inverse-secondary",
    item: "flex min-w-0 items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 text-primary",
    itemName: "min-w-0 truncate",
    itemDetail: "ml-auto shrink-0 pl-2 text-label-12 text-tertiary",
  },
});

export type AvatarGroupPerson = {
  /** Stays the same while the list changes, like a user id. */
  id: string;
  name: string;
  /** A photo. Initials show while it loads, and if it fails. */
  src?: string;
  /** A quiet second line in the tooltip and at the end of their row in the list, like "Viewing Web". */
  detail?: ReactNode;
  /** In the background: drawn lighter, and the list says Away. */
  away?: boolean;
  /** The person looking. Always shown, last, and tagged You in the list. */
  you?: boolean;
};

export type AvatarGroupProps = Omit<ComponentProps<"div">, "children"> & {
  /** In the order to show them, the most recent first. The one marked `you` goes last whatever the order. */
  people: AvatarGroupPerson[];
  /** How many avatars show before the rest become +N. 4 unless set. */
  max?: number;
  /** Names the list +N opens, and the row for screen readers. */
  label?: string;
};

/** Who's here: overlapping square avatars, then +N for the rest, which lists everyone. */
export function AvatarGroup({ people, max = 4, label = "Here now", className, ...props }: AvatarGroupProps) {
  const s = avatarGroupStyles();
  const you = people.find((p) => p.you);
  const ordered = you ? [...people.filter((p) => p !== you), you] : people;
  if (!ordered.length) return null;
  const overflow = ordered.length > max;
  // Past max, the rest become +N; the person looking keeps their place at the end of the avatars.
  const shown = overflow ? [...ordered.filter((p) => p !== you).slice(0, Math.max(0, max - (you ? 1 : 0))), ...(you ? [you] : [])] : ordered;
  const rest = ordered.length - shown.length;
  return (
    <div role="group" aria-label={`${label}: ${ordered.length}`} className={s.row({ className })} {...props}>
      {shown.map((p) => (
          <Tooltip
            key={p.id}
            content={
              <>
                <span className={s.tipName()}>{p.you ? `${p.name} (you)` : p.name}</span>
                {p.away ? <span className={s.tipDetail()}>Away</span> : p.detail != null ? <span className={s.tipDetail()}>{p.detail}</span> : null}
              </>
            }
          >
            <span tabIndex={0} className={s.slot()}>
              <Avatar name={p.name} src={p.src} shape="square" size="sm" className={cn(s.avatar(), p.away && s.away())} />
            </span>
          </Tooltip>
      ))}
      {rest > 0 ? (
        <Popover>
          <PopoverTrigger className={cn(s.slot(), s.more())} aria-label={`Everyone here: ${ordered.length}`}>
            +{rest}
          </PopoverTrigger>
          <PopoverPopup title={label} meta={ordered.length} align="end">
            <ul>
              {ordered.map((p) => (
                <li key={p.id} className={s.item()}>
                  <Avatar name={p.name} src={p.src} shape="square" size="sm" className={cn(p.away && s.away())} />
                  <span className={s.itemName()}>{p.name}</span>
                  {p.you ? <Badge size="sm">You</Badge> : null}
                  {p.away ? <span className={s.itemDetail()}>Away</span> : p.detail != null ? <span className={s.itemDetail()}>{p.detail}</span> : null}
                </li>
              ))}
            </ul>
          </PopoverPopup>
        </Popover>
      ) : null}
    </div>
  );
}
