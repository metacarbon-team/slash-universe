"use client";

// Combobox: pick from a long list by typing to filter it, like a reviewer out
// of everyone on the team. A Select with a search field: only the options can
// be picked, never free text. Put it in a Field for its label. With `multiple`,
// each pick is a chip in the field, and Backspace removes the last one.
//
//   <Field label="Reviewer">
//     <Combobox items={people} placeholder="Search people" />
//   </Field>
//
// Options take the same shape as Select's, so a list can move from one to the
// other when it grows.

import { Combobox as Base } from "@base-ui/react/combobox";
import { CaretUpDown, Check, X } from "@phosphor-icons/react";
import { useMemo, type ReactNode } from "react";
import { fieldFocus, fieldFrame, fieldSize, floating, listItem, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { OptionLead, type SelectItem } from "./select";

/** An option: the same shape as Select's. */
export type ComboboxItem<V extends string = string> = SelectItem<V>;

const frame = tv({
  base: [fieldFrame, fieldFocus, "cursor-text"],
  variants: {
    size: { sm: "", md: "", lg: "" },
    multiple: {
      // One line at the field's height; the end buttons sit 4px in from the right. An avatar moves back
      // by the border's width, so its inset matches top and bottom, as on Select.
      false: "[&_[data-slot=avatar]]:-ml-px",
      // Grows a line at a time as chips wrap; chips sit 4px in, the text where Input's starts.
      true: "h-auto flex-wrap py-0.5 pr-1 pl-1",
    },
  },
  compoundVariants: [
    { multiple: false, size: "sm", class: [fieldSize.sm, "pr-1"] },
    { multiple: false, size: "md", class: [fieldSize.md, "pr-1"] },
    { multiple: false, size: "lg", class: [fieldSize.lg, "pr-1.5"] },
    { multiple: true, size: "sm", class: "min-h-control-sm text-label-13" },
    { multiple: true, size: "md", class: "min-h-control-md text-label-14" },
    { multiple: true, size: "lg", class: "min-h-control-lg pr-1.5 text-label-14" },
    // An avatar sits as far from the left edge as from the top and bottom.
    { multiple: false, size: "sm", class: "has-data-[slot=avatar]:pl-1" },
    { multiple: false, size: "md", class: "has-data-[slot=avatar]:pl-1.5" },
    { multiple: false, size: "lg", class: "has-data-[slot=avatar]:pl-2" },
  ],
  defaultVariants: { size: "md", multiple: false },
});

const parts = tv({
  slots: {
    input: "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-tertiary disabled:text-disabled",
    // A fixed icon. With chips, it stays on the first line as they wrap.
    lead: "flex shrink-0 items-center self-start text-tertiary [&>svg]:size-icon-md",
    // Clear and the caret: quiet until hovered, like a ghost icon button.
    end: "flex shrink-0 items-center justify-center rounded-xs text-tertiary transition hover:bg-muted hover:text-primary data-disabled:text-disabled data-disabled:hover:bg-transparent [&_svg]:size-icon-sm",
    chips: "flex min-w-0 flex-1 flex-wrap items-center gap-1",
    // Left from the start of the text moves focus to the chips; the ring hugs the chip.
    chip: "flex min-w-0 items-center gap-0.5 rounded-xs bg-muted pr-0.5 pl-1.5 text-primary select-none focus-visible:outline-offset-0 data-disabled:text-disabled",
    chipRemove: "flex shrink-0 items-center justify-center rounded-xs text-tertiary hover:bg-selected hover:text-primary [&_svg]:size-icon-sm",
  },
  variants: {
    size: {
      sm: { end: "size-5", chip: "h-5 text-label-12", chipRemove: "size-4", input: "h-5", lead: "h-5" },
      md: { end: "size-6", chip: "h-6 text-label-13", chipRemove: "size-5", input: "h-6", lead: "h-6" },
      lg: { end: "size-6", chip: "h-7 text-label-14", chipRemove: "size-5", input: "h-7", lead: "h-7" },
    },
  },
  defaultVariants: { size: "md" },
});

// In a field of chips, the text and a fixed icon line up with a single field's.
const chipInputPad = { sm: "pl-1", md: "pl-1.5", lg: "pl-2" } as const;
const chipLeadInset = { sm: "ml-1", md: "ml-1.5", lg: "ml-2" } as const;

type CommonProps<V extends string> = {
  items: ComboboxItem<V>[];
  /** Says what to search for: "Search people". Shown until there's a pick or text. */
  placeholder?: string;
  size?: keyof typeof fieldSize;
  /** A fixed icon at the start, like a magnifying glass. It takes the place of the options' icons and avatars in the field. */
  icon?: ReactNode;
  /** Shown in the list when nothing matches. Says what was searched: "No people match". */
  empty?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  /** In a Form, it's invalid until something is picked, and the Field shows its error. */
  required?: boolean;
  /** The form field name. Submits the picked value, or one entry per value with `multiple`. */
  name?: string;
  /** Needed when the Combobox isn't in a Field. */
  "aria-label"?: string;
  className?: string;
};

export type ComboboxProps<V extends string = string> =
  | (CommonProps<V> & {
      multiple?: false;
      value?: V | null;
      defaultValue?: V | null;
      onValueChange?: (value: V | null) => void;
    })
  | (CommonProps<V> & {
      /** Pick several. Each shows as a chip in the field. */
      multiple: true;
      value?: V[];
      defaultValue?: V[];
      onValueChange?: (value: V[]) => void;
    });

export function Combobox<V extends string = string>(props: ComboboxProps<V>) {
  const { items, placeholder, size = "md", icon, empty = "No matches", disabled, invalid, required, name, className } = props;
  const ariaLabel = props["aria-label"];
  // Values are the options' ids; the list renders the options. The label is what's typed to find one.
  const collection = useMemo(() => Base.createItems(items, { getValue: (i) => i.value, getLabel: (i) => i.label }), [items]);
  const byValue = useMemo(() => new Map(items.map((i) => [i.value, i])), [items]);
  const s = parts({ size });

  const ends = (
    <span className="flex shrink-0 items-center">
      {/* Shown only with a pick, and not while disabled, when there's nothing it could do. */}
      <Base.Clear aria-label="Clear" className={cn(s.end(), "data-disabled:hidden")}>
        <X />
      </Base.Clear>
      <Base.Trigger aria-label="Show options" className={s.end()}>
        <CaretUpDown />
      </Base.Trigger>
    </span>
  );

  const popup = (
    <Base.Portal>
      <Base.Positioner sideOffset={4} className="z-50 outline-none">
        <Base.Popup className={cn(floating, popupMotion, "flex max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width) flex-col p-1")}>
          {/* Always mounted, so screen readers hear it; it has a size only while it says something. */}
          <Base.Empty className="text-label-14 text-tertiary not-empty:px-2 not-empty:py-1.5">{empty}</Base.Empty>
          <Base.List className="scroll-py-1 overflow-y-auto">
            {(item: ComboboxItem<V>) => (
              <Base.Item key={item.value} value={item.value} disabled={item.disabled} className={listItem}>
                <OptionLead item={item} />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.meta ? <span className="shrink-0 text-label-12 text-tertiary">{item.meta}</span> : null}
                <Base.ItemIndicator className="flex text-primary">
                  <Check className="size-icon-md" />
                </Base.ItemIndicator>
              </Base.Item>
            )}
          </Base.List>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );

  if (props.multiple) {
    return (
      <Base.Root<V, true, ComboboxItem<V>>
        items={collection}
        multiple
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(v) => props.onValueChange?.(v)}
        disabled={disabled}
        required={required}
        name={name}
      >
        <Base.InputGroup className={frame({ size, multiple: true, className })}>
          {icon ? <span className={cn(s.lead(), chipLeadInset[size])}>{icon}</span> : null}
          <Base.Value>
            {(values: V[]) => (
              <Base.Chips className={s.chips()} aria-label={values.length > 0 ? "Picked" : undefined}>
                {values.map((v) => {
                  const label = byValue.get(v)?.label ?? v;
                  return (
                    <Base.Chip key={v} aria-label={label} className={s.chip()}>
                      <span className="min-w-0 truncate">{label}</span>
                      <Base.ChipRemove aria-label={`Remove ${label}`} className={s.chipRemove()}>
                        <X />
                      </Base.ChipRemove>
                    </Base.Chip>
                  );
                })}
                <Base.Input
                  placeholder={values.length > 0 ? undefined : placeholder}
                  aria-label={ariaLabel}
                  aria-invalid={invalid || undefined}
                  className={cn(s.input(), "min-w-12", chipInputPad[size])}
                />
              </Base.Chips>
            )}
          </Base.Value>
          {ends}
        </Base.InputGroup>
        {popup}
      </Base.Root>
    );
  }

  return (
    <Base.Root<V, false, ComboboxItem<V>>
      items={collection}
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(v) => props.onValueChange?.(v)}
      disabled={disabled}
      required={required}
      name={name}
    >
      <Base.InputGroup className={frame({ size, multiple: false, className })}>
        {icon ? <span className={cn(s.lead(), "self-center")}>{icon}</span> : null}
        {icon ? null : (
          <Base.Value>
            {(current: V | null) => {
              const item = current == null ? undefined : byValue.get(current);
              return item ? <OptionLead item={item} /> : null;
            }}
          </Base.Value>
        )}
        <Base.Input placeholder={placeholder} aria-label={ariaLabel} aria-invalid={invalid || undefined} className={s.input()} />
        {ends}
      </Base.InputGroup>
      {popup}
    </Base.Root>
  );
}
