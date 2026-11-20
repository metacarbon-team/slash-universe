"use client";

// Select: pick one option from a short list, like a role. Looks like an Input
// at rest; the list opens below it. Put it in a Field for its label.

import { Select as Base } from "@base-ui/react/select";
import { CaretUpDown, Check } from "@phosphor-icons/react";
import { fieldFrame, fieldSize, floating, listItem, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export type SelectItem<V extends string = string> = {
  value: V;
  label: string;
  disabled?: boolean;
};

export type SelectProps<V extends string = string> = {
  items: SelectItem<V>[];
  value?: V | null;
  defaultValue?: V | null;
  onValueChange?: (value: V | null) => void;
  /** Shown until something is picked. Says what to pick: "Role". */
  placeholder?: string;
  size?: keyof typeof fieldSize;
  disabled?: boolean;
  invalid?: boolean;
  /** The form field name. */
  name?: string;
  /** Needed when the Select isn't in a Field. */
  "aria-label"?: string;
  className?: string;
};

export function Select<V extends string = string>({
  items,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  size = "md",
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
      <Base.Trigger
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={cn(
          fieldFrame,
          fieldSize[size],
          "text-left outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus data-disabled:bg-secondary data-disabled:text-disabled data-popup-open:border-secondary aria-invalid:border-danger",
          className,
        )}
      >
        <Base.Value placeholder={placeholder} className="min-w-0 flex-1 truncate data-placeholder:text-tertiary" />
        <Base.Icon className="flex text-tertiary">
          <CaretUpDown className="size-icon-sm" />
        </Base.Icon>
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner alignItemWithTrigger={false} sideOffset={4} className="z-50 outline-none">
          <Base.Popup className={cn(floating, popupMotion, "flex max-h-(--available-height) min-w-(--anchor-width) flex-col p-1")}>
            <Base.List className="overflow-y-auto">
              {items.map((item) => (
                <Base.Item key={item.value} value={item.value} disabled={item.disabled} className={listItem}>
                  <Base.ItemText className="min-w-0 flex-1 truncate">{item.label}</Base.ItemText>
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
