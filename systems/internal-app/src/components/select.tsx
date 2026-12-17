"use client";

// Select: pick one option from a short list, like a role. Looks like an Input
// at rest; the list opens below it. Put it in a Field for its label. Ghost
// drops the frame, for a select that stands alone, like a switcher. Options
// can lead with an icon or an avatar; the trigger shows the current one's.

import { Select as Base } from "@base-ui/react/select";
import { CaretUpDown, Check } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { fieldFrame, fieldSize, floating, listIcon, listItem, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Avatar, type AvatarProps } from "./avatar";

const trigger = tv({
  base: [
    fieldFrame,
    "text-left focus-visible:-outline-offset-1 data-disabled:bg-secondary data-disabled:text-disabled data-popup-open:border-secondary aria-invalid:border-danger",
  ],
  variants: {
    variant: {
      // An avatar moves back by the border's width, so its inset matches top and bottom.
      default: "[&_[data-slot=avatar]]:-ml-px",
      // No frame at rest: a fill on hover and while open, like a sidebar row. Medium, like a button.
      // No border either, so an avatar's inset is even; a red one comes back when it's invalid.
      ghost:
        "border-0 bg-transparent not-data-disabled:hover:bg-tertiary data-popup-open:bg-muted data-disabled:bg-transparent aria-invalid:border",
      // A value in a table cell that can be changed in place, like who a row is assigned to. Reads
      // like the cells beside it: regular text, no frame, and its avatar or text on the column's
      // edge. A fill and the caret on hover, focus and while open.
      cell: [
        "w-fit max-w-[calc(100%+0.5rem)] border-0 bg-transparent not-data-disabled:hover:bg-tertiary data-popup-open:bg-muted data-disabled:bg-transparent aria-invalid:border",
        "-ml-2 has-data-[slot=avatar]:-ml-1",
        "[&_[data-slot=caret]]:opacity-0 hover:[&_[data-slot=caret]]:opacity-100 focus-visible:[&_[data-slot=caret]]:opacity-100 data-popup-open:[&_[data-slot=caret]]:opacity-100",
      ],
    },
    // An icon keeps Input's padding, so the two line up in a form. An avatar, 20px, sits as far
    // from the left edge as from the top and bottom.
    size: {
      sm: [fieldSize.sm, "has-data-[slot=avatar]:pl-1"],
      md: [fieldSize.md, "has-data-[slot=avatar]:pl-1.5"],
      lg: [fieldSize.lg, "has-data-[slot=avatar]:pl-2"],
    },
  },
  compoundVariants: [
    { variant: "ghost", size: "sm", class: "text-label-13-medium" },
    { variant: "ghost", size: ["md", "lg"], class: "text-label-14-medium" },
    { variant: "cell", class: "text-label-14" },
  ],
  defaultVariants: { variant: "default", size: "md" },
});

/** Disabled, on the trigger or an option, an icon goes gray and an avatar turns muted. */
const iconSlot = cn(listIcon, "in-data-disabled:text-disabled");
const avatarSlot = "flex shrink-0 in-data-disabled:[&>*]:bg-muted in-data-disabled:[&>*]:text-disabled";

/** An avatar before an option: a person, { name, src }, or a space's tile, { icon, shape: "square", inverse: true }. */
export type SelectAvatar = Omit<AvatarProps, "size" | "className">;

export type SelectItem<V extends string = string> = {
  value: V;
  label: string;
  /** A 16px icon before the label, like a lock for "Only me". */
  icon?: ReactNode;
  /** A 20px avatar before the label, for a person or a space. Takes the place of the icon. */
  avatar?: SelectAvatar;
  /** Quiet text at the end of the option in the list, like a count. Not on the trigger. */
  meta?: ReactNode;
  disabled?: boolean;
};

export type SelectProps<V extends string = string> = {
  items: SelectItem<V>[];
  value?: V | null;
  defaultValue?: V | null;
  onValueChange?: (value: V | null) => void;
  /** Shown until something is picked. Says what to pick: "Role". */
  placeholder?: string;
  /** Default looks like an Input; ghost has no frame until it's hovered, for a switcher or a toolbar; cell reads like a table cell's value until it's hovered. */
  variant?: "default" | "ghost" | "cell";
  size?: keyof typeof fieldSize;
  /** A fixed icon at the start, like a funnel for a filter. It takes the place of the options' icons and avatars on the trigger. */
  icon?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  /** The form field name. */
  name?: string;
  /** Needed when the Select isn't in a Field. */
  "aria-label"?: string;
  className?: string;
};

/**
 * What leads an option, in the list and on the trigger. The avatar is hidden from screen readers: the label names it.
 * Combobox shares it, so options look the same in both.
 */
export function OptionLead({ item }: { item: Pick<SelectItem, "icon" | "avatar"> }) {
  if (item.avatar) {
    return (
      <span data-slot="avatar" aria-hidden className={avatarSlot}>
        <Avatar size="sm" {...item.avatar} />
      </span>
    );
  }
  if (item.icon) {
    return (
      <span data-slot="icon" className={iconSlot}>
        {item.icon}
      </span>
    );
  }
  return null;
}

export function Select<V extends string = string>({
  items,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  variant,
  size,
  icon,
  disabled,
  invalid,
  name,
  className,
  "aria-label": ariaLabel,
}: SelectProps<V>) {
  return (
    <Base.Root<V>
      items={items}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v)}
      disabled={disabled}
      name={name}
    >
      <Base.Trigger aria-label={ariaLabel} aria-invalid={invalid || undefined} className={trigger({ variant, size, className })}>
        {icon ? (
          <span data-slot="icon" className={cn(iconSlot, "text-tertiary")}>
            {icon}
          </span>
        ) : null}
        <Base.Value className="flex min-w-0 flex-1 items-center gap-2 data-placeholder:text-tertiary">
          {(current: V | null) => {
            const item = items.find((i) => i.value === current);
            if (!item) return <span className="min-w-0 truncate">{placeholder}</span>;
            return (
              <>
                {icon ? null : <OptionLead item={item} />}
                <span className="min-w-0 truncate">{item.label}</span>
              </>
            );
          }}
        </Base.Value>
        <Base.Icon data-slot="caret" className="flex text-tertiary transition-opacity">
          <CaretUpDown className="size-icon-sm" />
        </Base.Icon>
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner alignItemWithTrigger={false} sideOffset={4} className="z-50 outline-none">
          <Base.Popup className={cn(floating, popupMotion, "flex max-h-(--available-height) min-w-(--anchor-width) flex-col p-1")}>
            <Base.List className="overflow-y-auto">
              {items.map((item) => (
                <Base.Item key={item.value} value={item.value} disabled={item.disabled} className={listItem}>
                  <OptionLead item={item} />
                  <Base.ItemText className="min-w-0 flex-1 truncate">{item.label}</Base.ItemText>
                  {item.meta ? <span className="shrink-0 text-label-12 text-tertiary">{item.meta}</span> : null}
                  <Base.ItemIndicator className="flex text-primary">
                    <Check className="size-icon-md" />
                  </Base.ItemIndicator>
                </Base.Item>
              ))}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
