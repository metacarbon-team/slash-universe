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
//       <Combobox.Content empty="No vendors match" />
//     </Combobox.Root>
//   </Input.Root>
//
// Options take Select's shape, { value, label }, so a list can move from one to the other when it
// grows. Pass groups, { label, items }, for a list under headings. Combobox.Content renders the
// options on its own; give it a function of an option to render each row yourself, with Combobox.Item.

import { Combobox as Base } from "@base-ui/react/combobox";
import { CaretUpDown, Check, X } from "@phosphor-icons/react";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { floating, focusRing, listGroupLabel, listIndicator, listItem, listPopup, listSeparator, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Badge, badgeStyles } from "./badge";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";

export const comboboxStyles = tv({
  slots: {
    frame: "cursor-text",
    // The text after the picks starts where a single field's does.
    chips: "flex min-w-0 flex-1 flex-wrap items-center gap-1",
    // Clear and the caret: quiet until hovered, like a ghost Icon button.
    ends: "flex shrink-0 items-center",
    end: [
      "flex shrink-0 items-center justify-center rounded-sm text-neutral-subtle-default",
      "transition-colors duration-100 ease-out hover:bg-interactive-neutral-normal-hover hover:text-neutral-normal-default hover:transition-none",
      "data-disabled:pointer-events-none [&_svg]:size-icons-sm",
      focusRing,
    ],
    popup: [floating, popupMotion, listPopup, "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width)"],
    // Always there, so screen readers hear it; it takes space only while it says something.
    empty: "typography-body-regular text-neutral-subtle-default not-empty:py-2 not-empty:pr-2 not-empty:pl-2.5",
    // The shared row, as a grid so the check keeps its column, as on Select.
    item: [listItem, "grid grid-cols-[1fr_0.75rem]"],
    indicator: listIndicator,
    group: "group/combobox-group",
    groupLabel: listGroupLabel,
    // Between groups, not above the first.
    separator: [listSeparator, "group-first/combobox-group:hidden"],
  },
  variants: {
    size: {
      regular: { frame: "pr-1.5", end: "size-6" },
      sm: { frame: "pr-1", end: "size-6" },
      xs: { frame: "pr-1", end: "size-5", item: "rounded-xs py-1 pr-2 pl-2 typography-button-small" },
    },
    // Picks wrap onto more lines; the field grows, and the buttons stay on the first line.
    multiple: { true: { frame: "h-auto flex-wrap", ends: "self-start" } },
  },
  compoundVariants: [
    // Picks sit as far in from the left as from the top and bottom.
    { multiple: true, size: "regular", class: { frame: "min-h-10 py-1.5 pl-1.5" } },
    { multiple: true, size: "sm", class: { frame: "min-h-8 py-0.5 pl-1" } },
    { multiple: true, size: "xs", class: { frame: "min-h-6 py-0 pl-0.5" } },
  ],
  defaultVariants: { size: "regular", multiple: false },
});

/** An option: Select's shape. */
export type ComboboxOption = { value: string; label: string; disabled?: boolean };
/** Options under a heading. */
export type ComboboxOptionGroup = { label: string; items: ComboboxOption[] };

const isGrouped = (items: ComboboxOption[] | ComboboxOptionGroup[]): items is ComboboxOptionGroup[] => items.length > 0 && "items" in items[0];

type ComboboxContextValue = {
  size?: FieldSize;
  validationState?: ValidationState;
  multiple: boolean;
  disabled: boolean;
  grouped: boolean;
  labels: Map<string, string>;
};
const ComboboxContext = createContext<ComboboxContextValue>({ multiple: false, disabled: false, grouped: false, labels: new Map() });

type CommonRootProps = {
  /** The options, or groups of them: `{ value, label }` or `{ label, items }`. */
  items: ComboboxOption[] | ComboboxOptionGroup[];
  /** The field's height, if it isn't in an Input.Root: regular 40px, sm 32px, xs 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
  disabled?: boolean;
  /** In a form, it's invalid until something is picked. */
  required?: boolean;
  /** The form field name: submits the picked value, or one entry per value with `multiple`. */
  name?: string;
  /** Combobox.Field and Combobox.Content. */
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
  const { items, size, validationState, disabled = false, required, name, children } = props;
  // Values are the options' ids; the label is what's typed to find one, and what the field shows.
  const collection = useMemo(() => Base.createItems<ComboboxOption, string>(items, { getValue: (o) => o.value, getLabel: (o) => o.label }), [items]);
  const grouped = isGrouped(items);
  const labels = useMemo(() => new Map((isGrouped(items) ? items.flatMap((g) => g.items) : items).map((o) => [o.value, o.label])), [items]);
  const context = { size, validationState, multiple: Boolean(props.multiple), disabled, grouped, labels };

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
  /** Needed when it isn't in an Input.Root with an Input.Label. */
  "aria-label"?: string;
  className?: string;
};

/** The text field: the picks as Badges with `multiple`, the text, a clear button once something is picked, and the caret. */
function Field({ placeholder, className, "aria-label": ariaLabel }: ComboboxFieldProps) {
  const ctx = useContext(ComboboxContext);
  const field = useInputRoot();
  const size = ctx.size ?? field?.size ?? "regular";
  const validationState = ctx.validationState ?? field?.validationState ?? "default";
  const f = fieldStyles({ size, validationState });
  const s = comboboxStyles({ size, multiple: ctx.multiple });

  const inputProps = {
    id: field?.id,
    "aria-label": ariaLabel,
    "aria-invalid": validationState === "error" || undefined,
    "aria-describedby": field ? field.messageId : undefined,
  };

  const ends = (
    <span className={s.ends()}>
      <Base.Clear aria-label="Clear" className={s.end()}>
        <X aria-hidden />
      </Base.Clear>
      <Base.Trigger aria-label="Show options" className={s.end()}>
        <CaretUpDown aria-hidden />
      </Base.Trigger>
    </span>
  );

  if (!ctx.multiple) {
    return (
      <Base.InputGroup className={cn(f.frame(), s.frame(), className)}>
        <Base.Input placeholder={placeholder} className={f.control()} {...inputProps} />
        {ends}
      </Base.InputGroup>
    );
  }

  const badgeSize = size === "xs" ? "xs" : "small";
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
              className={cn(f.control(), size === "xs" ? "h-5" : "h-6", "min-w-12 pl-1.5")}
              {...inputProps}
            />
          </Base.Chips>
        )}
      </Base.Value>
      {ends}
    </Base.InputGroup>
  );
}

export type ComboboxContentProps = {
  /** Shown when nothing matches what's typed. Say what was searched: "No vendors match". */
  empty?: ReactNode;
  /** Renders one option's row, with Combobox.Item. Leave it out for the label and the check. */
  children?: (option: ComboboxOption) => ReactNode;
  className?: string;
};

/** The list: in a portal, under the field, at least as wide as it and up to 320px tall. Renders the options, under their groups' labels. */
function Content({ empty = "No matches", children, className }: ComboboxContentProps) {
  const { grouped } = useContext(ComboboxContext);
  const s = comboboxStyles();
  const row =
    children ??
    ((option: ComboboxOption) => (
      <Item key={option.value} value={option.value} disabled={option.disabled}>
        {option.label}
      </Item>
    ));
  return (
    <Base.Portal>
      <Base.Positioner align="start" sideOffset={4} className="z-50 outline-none">
        <Base.Popup className={s.popup({ className })}>
          <Base.Empty className={s.empty()}>{empty}</Base.Empty>
          <Base.List className="outline-none">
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
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export type ComboboxItemProps = {
  /** The option's `value`. */
  value: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** One option: its label, and a gold check when it's picked. Only for a Combobox.Content function. */
function Item({ value, disabled, className, children }: ComboboxItemProps) {
  const { size } = useContext(ComboboxContext);
  const field = useInputRoot();
  const s = comboboxStyles({ size: size ?? field?.size ?? "regular" });
  return (
    <Base.Item value={value} disabled={disabled} className={s.item({ className })}>
      <span className="min-w-0 truncate">{children}</span>
      <Base.ItemIndicator className={s.indicator()}>
        <Check aria-hidden />
      </Base.ItemIndicator>
    </Base.Item>
  );
}

/** The combobox, as compound parts. */
export const Combobox = { Root, Field, Content, Item };
