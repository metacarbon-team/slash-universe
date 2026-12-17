"use client";

// Combobox: pick from a long list by typing, like a vendor out of hundreds. A Select with a text
// field: typing filters the list, and only its options can be picked, never free text. With
// `multiple`, each pick is a Badge in the field; Backspace removes the last one. Like Select, it
// goes in an Input.Root and takes the field's label, size and state.
//
//   <Input.Root>
//     <Input.Label>Vendor</Input.Label>
//     <Combobox.Root items={vendors} defaultValue="figma">
//       <Combobox.Field placeholder="Search vendors" />
//       <Combobox.Popup empty="No vendors match" />
//     </Combobox.Root>
//   </Input.Root>
//
// Options take Select's shape, { value, label }, so a list can move from one to the other when it
// grows. Pass groups, { label, items }, for a list under headings. Combobox.Popup renders the
// options on its own; give it a function of an option to render each row yourself, with Combobox.Item.

import { Combobox as Base } from "@base-ui/react/combobox";
import { CaretUpDown, Check, X } from "@phosphor-icons/react";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ListScroll } from "../lib/list-scroll";
import { floating, focusRing, listGroupLabel, listIndicator, listItem, listPopup, listSeparator, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Badge, badgeStyles } from "./badge";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";
import { OptionDetail, OptionIcon, type ListOption, type OptionIconValue } from "../lib/option";

export const comboboxStyles = tv({
  slots: {
    frame: "cursor-text",
    // The text after the picks starts where a single field's does.
    chips: "flex min-w-0 flex-1 flex-wrap items-center gap-1",
    // Clear and the caret, in Input.Button's colors. Once something is picked, Clear takes the caret's place.
    ends: "flex shrink-0 items-center [&:has(>[data-slot=combobox-clear])>[data-slot=combobox-caret]]:hidden",
    end: [
      "flex shrink-0 items-center justify-center rounded-sm text-neutral-normal-default",
      "transition-colors duration-100 ease-out hover:bg-interactive-neutral-normal-hover hover:text-neutral-prominent-default hover:transition-none",
      "data-disabled:pointer-events-none [&_svg]:size-icons-md",
      focusRing,
    ],
    popup: [floating, popupMotion, listPopup, "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width)"],
    // Always there, so screen readers hear it; it takes space only while it says something.
    empty: "typography-body-regular text-neutral-subtle-default not-empty:py-2 not-empty:pr-2 not-empty:pl-2.5",
    // The shared row, as a grid so the check keeps its column, as on Select.
    item: [listItem, "grid grid-cols-[1fr_0.75rem]"],
    // An option's icon, label and detail in a row.
    rich: "flex min-w-0 items-center gap-2",
    label: "min-w-0 flex-1 truncate",
    // The picked option's detail after the text.
    trail: "ms-2 flex shrink-0 items-center",
    indicator: listIndicator,
    group: "group/combobox-group",
    groupLabel: listGroupLabel,
    // Between groups, not above the first.
    separator: [listSeparator, "group-first/combobox-group:hidden"],
  },
  variants: {
    size: {
      lg: { frame: "pr-1.5", end: "size-6" },
      md: { frame: "pr-1", end: "size-6" },
      // The list is the same at every size; only the field shrinks.
      sm: { frame: "pr-1", end: "size-5" },
    },
    // Picks wrap onto more lines; the field grows, and the buttons stay on the first line.
    multiple: { true: { frame: "h-auto flex-wrap", ends: "self-start" } },
    // Ghost: Input's ghost frame, no edge, fill or shadow, with Select ghost's fill on hover, while
    // typing and while open, so it still reads as something to click. For a picker inside a row or a
    // popover that is already its frame.
    variant: {
      default: {},
      ghost: {
        frame: [
          "hover:bg-interactive-neutral-normal-hover hover:transition-none focus-within:bg-interactive-neutral-normal-hover",
          "data-[popup-open]:bg-interactive-neutral-normal-hover",
        ],
      },
    },
  },
  compoundVariants: [
    // Picks sit as far in from the left as from the top and bottom.
    // A row of picks fills the field's height exactly, so clear or the caret, as tall as a pick,
    // centers on the first row.
    { multiple: true, size: "lg", class: { frame: "min-h-10 py-1.75 pl-1.5", ends: "h-6" } },
    { multiple: true, size: "md", class: { frame: "min-h-8 py-0.75 pl-1", ends: "h-6" } },
    { multiple: true, size: "sm", class: { frame: "min-h-6 py-0.25 pl-0.5", ends: "h-5" } },
  ],
  defaultVariants: { size: "lg", multiple: false, variant: "default" },
});

/** An option: Select's shape, `{ value, label }`, with an icon and a detail if they help. */
export type ComboboxOption = ListOption;
/** Options under a heading. */
export type ComboboxOptionGroup = { label: string; items: ComboboxOption[] };

const isGrouped = (items: ComboboxOption[] | ComboboxOptionGroup[]): items is ComboboxOptionGroup[] => items.length > 0 && "items" in items[0];

export type ComboboxVariant = "default" | "ghost";
type ComboboxContextValue = {
  size?: FieldSize;
  variant: ComboboxVariant;
  validationState?: ValidationState;
  multiple: boolean;
  disabled: boolean;
  grouped: boolean;
  labels: Map<string, string>;
  options: Map<string, ComboboxOption>;
};
const ComboboxContext = createContext<ComboboxContextValue>({ variant: "default", multiple: false, disabled: false, grouped: false, labels: new Map(), options: new Map() });

type CommonRootProps = {
  /** The options, or groups of them: `{ value, label }` or `{ label, items }`. */
  items: ComboboxOption[] | ComboboxOptionGroup[];
  /** The field's height, if it isn't in an Input.Root: lg 40px, md 32px, sm 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
  /** default: a field. ghost: no edge, fill or shadow until hovered, for a picker inside a row or a popover that is already its frame. */
  variant?: ComboboxVariant;
  disabled?: boolean;
  /** In a form, it's invalid until something is picked. */
  required?: boolean;
  /** The form field name: submits the picked value, or one entry per value with `multiple`. */
  name?: string;
  /** Combobox.Field and Combobox.Popup. */
  children: ReactNode;
};

export type ComboboxRootProps = CommonRootProps &
  (
    | { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
    | {
        /** Pick several. Each pick shows as a Badge in the field. */
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onValueChange?: (value: string[]) => void;
      }
  );

/** Holds the options and what's picked. Values are the options' `value`s. */
function Root(props: ComboboxRootProps) {
  const { items, size, validationState, variant = "default", disabled = false, required, name, children } = props;
  // Values are the options' ids; the label is what's typed to find one, and what the field shows.
  const collection = useMemo(() => Base.createItems<ComboboxOption, string>(items, { getValue: (o) => o.value, getLabel: (o) => o.label }), [items]);
  const grouped = isGrouped(items);
  const options = useMemo(() => new Map((isGrouped(items) ? items.flatMap((g) => g.items) : items).map((o) => [o.value, o])), [items]);
  const labels = useMemo(() => new Map([...options].map(([value, o]) => [value, o.label])), [options]);
  const context = { size, validationState, variant, multiple: Boolean(props.multiple), disabled, grouped, labels, options };

  if (props.multiple) {
    return (
      <ComboboxContext.Provider value={context}>
        <Base.Root<string, true, ComboboxOption>
          items={collection}
          multiple
          value={props.value}
          defaultValue={props.defaultValue}
          onValueChange={(value) => props.onValueChange?.(value)}
          disabled={disabled}
          required={required}
          name={name}
        >
          {children}
        </Base.Root>
      </ComboboxContext.Provider>
    );
  }
  return (
    <ComboboxContext.Provider value={context}>
      <Base.Root<string, false, ComboboxOption>
        items={collection}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value) => props.onValueChange?.(value)}
        disabled={disabled}
        required={required}
        name={name}
      >
        {children}
      </Base.Root>
    </ComboboxContext.Provider>
  );
}

export type ComboboxFieldProps = {
  /** What to search for, like "Search vendors". Shown until there's a pick or text. */
  placeholder?: string;
  /** An icon at the left edge, for what kind of thing it picks: `iconLeft={User}`. The picked option's own icon takes its place. */
  iconLeft?: OptionIconValue;
  /** Needed when it isn't in an Input.Root with an Input.Label. */
  "aria-label"?: string;
  className?: string;
};

/** The text field: the picks as Badges with `multiple`, the text, a clear button once something is picked, and the caret. */
function Field({ placeholder, iconLeft: icon, className, "aria-label": ariaLabel }: ComboboxFieldProps) {
  const ctx = useContext(ComboboxContext);
  const field = useInputRoot();
  const size = ctx.size ?? field?.size ?? "lg";
  const validationState = ctx.validationState ?? field?.validationState ?? "default";
  const f = fieldStyles({ size, validationState, variant: ctx.variant });
  const s = comboboxStyles({ size, multiple: ctx.multiple, variant: ctx.variant });

  const inputProps = {
    id: field?.id,
    "aria-label": ariaLabel,
    "aria-invalid": validationState === "error" || undefined,
    "aria-describedby": field ? field.messageId : undefined,
  };

  const ends = (
    <span className={s.ends()}>
      <Base.Clear data-slot="combobox-clear" aria-label="Clear" className={s.end()}>
        <X aria-hidden />
      </Base.Clear>
      <Base.Trigger data-slot="combobox-caret" aria-label="Show options" className={s.end()}>
        <CaretUpDown aria-hidden />
      </Base.Trigger>
    </span>
  );

  if (!ctx.multiple) {
    // The picked option's icon and detail, or the field's own icon while nothing is picked.
    const rich = Boolean(icon) || [...ctx.options.values()].some((o) => o.icon || o.detail);
    return (
      <Base.InputGroup className={cn(f.frame(), s.frame(), className)}>
        {rich ? (
          <Base.Value>
            {(value: string | null) => {
              const option = value == null ? undefined : ctx.options.get(value);
              const Icon = option?.icon ?? icon;
              return Icon ? (
                <span data-slot="field-icon" className={f.icon()}>
                  <OptionIcon icon={Icon} />
                </span>
              ) : null;
            }}
          </Base.Value>
        ) : null}
        <Base.Input placeholder={placeholder} className={f.control()} {...inputProps} />
        {rich ? (
          <Base.Value>
            {(value: string | null) => {
              const detail = value == null ? undefined : ctx.options.get(value)?.detail;
              return detail ? (
                <span className={s.trail()}>
                  <OptionDetail detail={detail} />
                </span>
              ) : null;
            }}
          </Base.Value>
        ) : null}
        {ends}
      </Base.InputGroup>
    );
  }

  const badgeSize = size === "sm" ? "xs" : "sm";
  return (
    <Base.InputGroup className={cn(f.frame(), s.frame(), className)}>
      <Base.Value>
        {(values: string[]) => (
          <Base.Chips className={s.chips()} aria-label={values.length > 0 ? "Picked" : undefined}>
            {values.map((value) => {
              const label = ctx.labels.get(value) ?? value;
              return (
                <Base.Chip
                  key={value}
                  aria-label={label}
                  render={
                    <Badge
                      size={badgeSize}
                      type="outlined"
                      disabled={ctx.disabled}
                      className={focusRing}
                      rightSlot={
                        <Base.ChipRemove aria-label={`Remove ${label}`} className={badgeStyles().remove()}>
                          <X aria-hidden className="size-icons-xs" />
                        </Base.ChipRemove>
                      }
                    />
                  }
                >
                  {label}
                </Base.Chip>
              );
            })}
            <Base.Input
              placeholder={values.length > 0 ? undefined : placeholder}
              className={cn(f.control(), size === "sm" ? "h-5" : "h-6", "min-w-12 pl-1.5")}
              {...inputProps}
            />
          </Base.Chips>
        )}
      </Base.Value>
      {ends}
    </Base.InputGroup>
  );
}

export type ComboboxPopupProps = {
  /** Shown when nothing matches what's typed. Say what was searched: "No vendors match". */
  empty?: ReactNode;
  /** Renders one option's row, with Combobox.Item. Leave it out for the label and the check. */
  children?: (option: ComboboxOption) => ReactNode;
  className?: string;
};

/** The list: in a portal, under the field, at least as wide as it and up to 320px tall. Renders the options, under their groups' labels. */
function Popup({ empty = "No matches", children, className }: ComboboxPopupProps) {
  const { grouped } = useContext(ComboboxContext);
  const s = comboboxStyles();
  const row =
    children ??
    ((option: ComboboxOption) => (
      <Item key={option.value} value={option.value} disabled={option.disabled} icon={option.icon} detail={option.detail}>
        {option.label}
      </Item>
    ));
  return (
    <Base.Portal>
      <Base.Positioner align="start" sideOffset={4} className="z-50 outline-none">
        <Base.Popup className={s.popup({ className })}>
          <ListScroll>
            <Base.Empty className={s.empty()}>{empty}</Base.Empty>
            <Base.List className="flex flex-col outline-none">
              {grouped
                ? (group: ComboboxOptionGroup) => (
                    <Base.Group key={group.label} items={group.items} className={s.group()}>
                      <Base.Separator className={s.separator()} />
                      <Base.GroupLabel className={s.groupLabel()}>{group.label}</Base.GroupLabel>
                      <Base.Collection>{row}</Base.Collection>
                    </Base.Group>
                  )
                : row}
            </Base.List>
          </ListScroll>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export type ComboboxItemProps = {
  /** The option's `value`. */
  value: string;
  /** A Phosphor icon before the label. */
  icon?: OptionIconValue;
  /** A short figure after the label, like a balance. */
  detail?: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** One option: its label, and a gold check when it's picked. Only for a Combobox.Popup function. */
function Item({ value, icon, detail, disabled, className, children }: ComboboxItemProps) {
  const { size } = useContext(ComboboxContext);
  const field = useInputRoot();
  const s = comboboxStyles({ size: size ?? field?.size ?? "lg" });
  return (
    <Base.Item value={value} disabled={disabled} className={s.item({ className })}>
      <span className={s.rich()}>
        <OptionIcon icon={icon} />
        <span className={s.label()}>{children}</span>
        <OptionDetail detail={detail} />
      </span>
      <Base.ItemIndicator className={s.indicator()}>
        <Check aria-hidden />
      </Base.ItemIndicator>
    </Base.Item>
  );
}

/** The combobox, as compound parts. */
export const Combobox = { Root, Field, Popup, Item };
