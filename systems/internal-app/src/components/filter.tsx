"use client";

// Filter: narrows a table of records by one field, like who a canvas is assigned to. A button in
// the toolbar that opens a menu of the field's options. Empty, it's a dashed outline with the
// field's name; set, it fills and shows what it's set to, with an × that clears it.
//
//   <Filter label="Status" items={statuses} value={status} onValueChange={setStatus} />
//   <Filter label="Assigned to" multiple items={people} value={assignees} onValueChange={setAssignees} />
//
// One option at a time by default, like a date range: picking one closes the menu. With
// `multiple`, any number, like several people: the menu stays open while they're picked, and an
// empty list is no filter.

import { Menu as Base } from "@base-ui/react/menu";
import { CaretDown, X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { tv } from "../lib/tv";
import { Avatar } from "./avatar";
import { badgeStyles } from "./badge";
import { MenuCheckboxItem, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuItem } from "./menu";
import type { SelectAvatar } from "./select";

export const filterStyles = tv({
  slots: {
    root: "inline-flex h-control-sm shrink-0 items-center rounded-sm text-label-13 whitespace-nowrap transition",
    trigger: [
      "inline-flex h-full min-w-0 cursor-default items-center gap-1.5 rounded-sm pl-2.5 outline-none",
      "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
    ],
    name: "text-secondary",
    value: "min-w-0 truncate text-label-13-medium text-primary",
    caret: "flex text-tertiary [&>svg]:size-icon-sm",
    clear: [
      "mr-1 flex size-5 shrink-0 cursor-default items-center justify-center rounded-xs text-tertiary transition outline-none hover:bg-tertiary hover:text-primary [&>svg]:size-icon-sm",
      "focus-visible:outline-2 focus-visible:outline-focus",
    ],
  },
  variants: {
    set: {
      // Empty: a dashed outline, so it reads as a place to add a filter.
      false: { root: "border border-dashed border-secondary hover:border-solid hover:bg-secondary", trigger: "pr-2" },
      // Set: a fill, with what it's set to and an × at the end.
      true: { root: "bg-muted", trigger: "pr-1.5" },
    },
  },
  defaultVariants: { set: false },
});

export type FilterItem<V extends string = string> = {
  value: V;
  label: string;
  /** An icon before the label. */
  icon?: ReactNode;
  /** An avatar before the label, like a person's: { name, src }. Takes the place of the icon. */
  avatar?: SelectAvatar;
  /** A status dot before the label, in a Badge's tones, like a canvas's status. Takes the place of the icon. */
  dot?: "info" | "success" | "warning" | "danger";
  /** Quiet text at the end: how many rows have it. */
  meta?: ReactNode;
};

type Common<V extends string> = {
  /** The field it filters by, like Assigned to. Shown on the button and to screen readers. */
  label: string;
  items: FilterItem<V>[];
  /** What the button says when set, in place of the picked options' labels, like "Last 30 days". */
  valueLabel?: ReactNode;
  className?: string;
};

export type FilterProps<V extends string = string> = Common<V> &
  (
    | { multiple?: false; value: V | null; onValueChange: (value: V | null) => void }
    | { multiple: true; value: V[]; onValueChange: (value: V[]) => void }
  );

/** The option's avatar, dot or icon, before its label. A dot sits in an icon's 16px, so labels line up. */
function lead(item: FilterItem) {
  if (item.avatar) return <Avatar size="sm" {...item.avatar} />;
  if (item.dot) {
    const s = badgeStyles({ dot: item.dot });
    return (
      <span aria-hidden className="flex size-icon-md items-center justify-center">
        <span className={s.dot()} />
      </span>
    );
  }
  return item.icon;
}

export function Filter<V extends string = string>(props: FilterProps<V>) {
  const { label, items, valueLabel, className } = props;
  const picked = props.multiple ? props.value : props.value == null ? [] : [props.value];
  const set = picked.length > 0;
  const s = filterStyles({ set });

  // The picked option's label, or the first one's and how many more.
  const names = items.filter((item) => picked.includes(item.value)).map((item) => item.label);
  const shown = valueLabel ?? (names.length > 1 ? `${names[0]} +${names.length - 1}` : (names[0] ?? null));

  const clear = () => (props.multiple ? props.onValueChange([]) : props.onValueChange(null));
  const toggle = (value: V, on: boolean) => {
    if (!props.multiple) return;
    props.onValueChange(on ? [...props.value, value] : props.value.filter((v) => v !== value));
  };

  return (
    <span className={s.root({ className })}>
      <Base.Root>
        <Base.Trigger aria-label={set ? `${label}: ${names.join(", ")}` : label} className={s.trigger()}>
          <span className={s.name()}>{label}</span>
          {set ? <span className={s.value()}>{shown}</span> : null}
          {set ? null : (
            <span className={s.caret()}>
              <CaretDown />
            </span>
          )}
        </Base.Trigger>
        <MenuPopup className="min-w-48">
          {props.multiple ? (
            items.map((item) => (
              <MenuCheckboxItem
                key={item.value}
                checked={props.value.includes(item.value)}
                onCheckedChange={(on) => toggle(item.value, on)}
                icon={lead(item)}
                meta={item.meta}
              >
                {item.label}
              </MenuCheckboxItem>
            ))
          ) : (
            <MenuRadioGroup value={props.value ?? ""} onValueChange={(value: V) => props.onValueChange(value)}>
              {items.map((item) => (
                <MenuRadioItem key={item.value} value={item.value} icon={lead(item)} meta={item.meta}>
                  {item.label}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          )}
          {set ? (
            <>
              <MenuSeparator />
              <MenuItem onClick={clear}>Clear</MenuItem>
            </>
          ) : null}
        </MenuPopup>
      </Base.Root>
      {set ? (
        <button type="button" aria-label={`Clear ${label}`} onClick={clear} className={s.clear()}>
          <X />
        </button>
      ) : null}
    </span>
  );
}
