"use client";

// Select: Slash's select. Pick one from a list. The trigger looks like an Input field; in an
// Input.Root it takes the field's label, size and state.
//
//   <Input.Root>
//     <Input.Label>Card</Input.Label>
//     <Select.Root items={cards} defaultValue="ops">
//       <Select.Trigger>
//         <Select.Value placeholder="Pick a card" />
//         <Select.Icon />
//       </Select.Trigger>
//       <Select.Popup>
//         {cards.map((c) => <Select.Item key={c.value} value={c.value}>{c.label}</Select.Item>)}
//       </Select.Popup>
//     </Select.Root>
//   </Input.Root>
//
// With `search`, a search field sits at the top of the list and typing filters it, like a currency
// out of dozens. Select.Popup then renders the items from Select.Root's `items` itself.
//
//   <Select.Root items={currencies} defaultValue="usd" search="Search currencies">
//     <Select.Trigger aria-label="Currency" />
//     <Select.Popup empty="No currencies match" />
//   </Select.Root>

import { Combobox as SearchBase } from "@base-ui/react/combobox";
import { Select as Base } from "@base-ui/react/select";
import { CaretDown, CaretUpDown, Check, MagnifyingGlass } from "@phosphor-icons/react";
import { createContext, forwardRef, useContext, useMemo, type ComponentProps, type ReactNode } from "react";
import { ListScroll } from "../lib/list-scroll";
import { floating, focusRing, listGroupLabel, listIndicator, listItem, listPopup, listSeparator, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { useInInputGroup } from "./input-group";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";
import { OptionDetail, OptionIcon, type ListOption, type OptionIconValue } from "../lib/option";

export const selectStyles = tv({
  slots: {
    trigger: "cursor-default justify-between text-left select-none",
    value: "min-w-0 flex-1 truncate data-placeholder:text-neutral-subtle-default",
    // The picked option with its icon and detail.
    rich: "flex min-w-0 items-center gap-2",
    label: "min-w-0 flex-1 truncate",
    icon: "flex text-neutral-normal-default [&_svg]:size-icons-md",
    popup: [floating, popupMotion, listPopup, "min-w-(--anchor-width)"],
    // With search: the field on top, the list scrolling under it. At least 192px wide, so a ghost
    // trigger's list still fits what's typed.
    searchPopup: [floating, popupMotion, listPopup, "max-h-[min(var(--available-height),20rem)] min-w-[max(var(--anchor-width),12rem)]"],
    search: "flex shrink-0 items-center gap-2 border-b border-neutral-normal-default px-3 text-neutral-subtle-default [&_svg]:size-icons-md",
    searchInput: "h-9 min-w-0 flex-1 bg-transparent typography-body-regular text-neutral-prominent-default outline-none placeholder:text-neutral-subtle-default",
    // Always there, so screen readers hear it; it takes space only while it says something.
    empty: "typography-body-regular text-neutral-subtle-default not-empty:py-2 not-empty:pr-2 not-empty:pl-2.5",
    // The shared row, as a grid so the check keeps its column.
    item: [listItem, "grid grid-cols-[1fr_0.75rem]"],
    indicator: listIndicator,
    groupLabel: listGroupLabel,
    separator: listSeparator,
  },
  variants: {
    size: {
      lg: {},
      md: {},
      // The list is the same at every size; only the trigger shrinks.
      sm: {},
    },
    // Ghost: no edge, fill or shadow until hovered, as wide as its value, like the currency beside a
    // bill's total. Slash's ghost dropdown: a ghost-neutral button that opens a list.
    variant: {
      default: {},
      ghost: {
        trigger: [
          // 6px between the icon, value and caret: between a button's 4px and a field's 8px.
          "gap-1.5 text-neutral-prominent-default hover:bg-interactive-neutral-normal-hover data-[popup-open]:bg-interactive-neutral-normal-hover",
          "hover:transition-none has-[:disabled]:text-neutral-normal-disabled",
        ],
      },
    },
    // fit: as wide as its value, with the caret right after it. full: as wide as its container; the
    // icon and value stay at the left and the caret goes to the right edge. Ghost fits by default, a
    // field fills.
    width: {
      fit: { trigger: "w-fit justify-start", value: "flex-none" },
      full: { trigger: "w-full" },
    },
  },
  compoundVariants: [
    // Slash's small ghost dropdown is a small button: 6px at the sides, button small.
    { variant: "ghost", size: "sm", class: { trigger: "px-1.5 typography-button-small" } },
    { variant: "ghost", size: "md", class: { trigger: "px-2 typography-button-medium" } },
    { variant: "ghost", size: "lg", class: { trigger: "px-2.5 typography-button-medium" } },
  ],
  defaultVariants: { size: "lg", variant: "default" },
});

export type SelectVariant = "default" | "ghost";
export type SelectWidth = "fit" | "full";
type SelectContextValue = {
  size?: FieldSize;
  validationState?: ValidationState;
  variant?: SelectVariant;
  width?: SelectWidth;
  /** The options with an icon or a detail. */
  options: Map<string, ListOption>;
  /** Every option, in order. */
  list: ListOption[];
  /** The search field's placeholder, or null without search. */
  search: string | null;
};
const SelectContext = createContext<SelectContextValue>({ options: new Map(), list: [], search: null });

/** An option: `{ value, label }`, and an icon and a detail, like an account's balance, if they help. */
export type SelectOption = ListOption;

export type SelectRootProps = ComponentProps<typeof Base.Root> & {
  /** The trigger's height, if it isn't in an Input.Root: lg 40px, md 32px, sm 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
  /** default: a field. ghost: no edge or fill until hovered, as wide as its value, for a picker inside text or a row, like a total's currency. */
  variant?: SelectVariant;
  /** fit: as wide as its value, the caret right after it. full: as wide as its container, the icon and value at the left and the caret at the right edge. Ghost fits by default, the default variant fills. */
  width?: SelectWidth;
  /** A search field at the top of the list that filters it: `true`, or what to search for, like "Search currencies". Needs `items`. For a list long enough to scroll. */
  search?: boolean | string;
};

function Root({ size, validationState, variant, width, search, children, ...props }: SelectRootProps) {
  const items = props.items;
  const list = useMemo(() => (Array.isArray(items) ? (items as ListOption[]) : []), [items]);
  // Options with an icon or a detail: the trigger and each item show them.
  const options = useMemo(() => new Map(list.filter((o) => o.icon || o.detail).map((o) => [o.value, o])), [list]);
  const placeholder = search ? (typeof search === "string" ? search : "Search") : null;
  return (
    <SelectContext.Provider value={{ size, validationState, variant, width, options, list, search: placeholder }}>
      {placeholder != null ? (
        <SearchRoot list={list} {...props}>
          {children}
        </SearchRoot>
      ) : (
        <Base.Root {...props}>{children}</Base.Root>
      )}
    </SelectContext.Provider>
  );
}

/** With search, a combobox whose text field is in the list: the trigger stays a button, and the value is what submits. */
function SearchRoot({
  list,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
  children,
}: Omit<SelectRootProps, "size" | "validationState" | "variant" | "width" | "search"> & { list: ListOption[] }) {
  const collection = useMemo(() => SearchBase.createItems<ListOption, string>(list, { getValue: (o) => o.value, getLabel: (o) => o.label }), [list]);
  // Select's handlers take Select's event details; they get the combobox's, which carry the same reason.
  const change = onValueChange as ((value: unknown, details: unknown) => void) | undefined;
  const openChange = onOpenChange as ((open: boolean, details: unknown) => void) | undefined;
  return (
    <SearchBase.Root<string, false, ListOption>
      items={collection}
      value={value as string | null | undefined}
      defaultValue={defaultValue as string | null | undefined}
      onValueChange={change ? (next, details) => change(next, details) : undefined}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={openChange ? (next, details) => openChange(next, details) : undefined}
      disabled={disabled}
      required={required}
      name={name}
    >
      {children}
    </SearchBase.Root>
  );
}

export type SelectTriggerProps = Omit<ComponentProps<typeof Base.Trigger>, "className" | "children" | "prefix"> & {
  /** An icon at the left edge for what it picks, shown while nothing is; the picked option's icon takes its place. */
  iconLeft?: OptionIconValue;
  /** Text before the value, like `Sort by` in a toolbar. */
  prefix?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** The field that opens the list. With no children, it shows the value and the caret. */
const Trigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function Trigger({ iconLeft, prefix, className, children, id, ...props }, ref) {
  const ctx = useContext(SelectContext);
  const field = useInputRoot();
  // In an InputGroup the label belongs to the text field; the trigger is named by its aria-label.
  const inGroup = useInInputGroup();
  const size = ctx.size ?? field?.size ?? "lg";
  const validationState = ctx.validationState ?? field?.validationState ?? "default";
  const variant = ctx.variant ?? "default";
  const width = ctx.width ?? (variant === "ghost" ? "fit" : "full");
  const f = fieldStyles({ size, validationState, variant });
  // With search the trigger is the combobox's: a button, with the text field in the list.
  const Trigger = (ctx.search != null ? SearchBase.Trigger : Base.Trigger) as typeof Base.Trigger;
  return (
    <Trigger
      ref={ref}
      id={id ?? (inGroup ? undefined : field?.id)}
      aria-invalid={validationState === "error" || undefined}
      className={cn(f.frame(), selectStyles({ size, variant, width }).trigger(), focusRing, className)}
      {...props}
    >
      <LeadIcon icon={iconLeft} className={f.icon()} />
      {prefix != null ? <span className={f.slot()}>{prefix}</span> : null}
      {children ?? (
        <>
          <Value />
          <Icon />
        </>
      )}
    </Trigger>
  );
});

/** The leading icon: the picked option's, or the trigger's own while nothing is picked. The field's left padding tightens around it. */
function LeadIcon({ icon, className }: { icon?: OptionIconValue; className?: string }) {
  const { options, search } = useContext(SelectContext);
  if (!icon && ![...options.values()].some((o) => o.icon)) return null;
  const Value = (search != null ? SearchBase.Value : Base.Value) as typeof Base.Value;
  return (
    <Value>
      {(value: string | null) => {
        const shown = (value == null ? undefined : options.get(value)?.icon) ?? icon;
        return shown ? (
          <span data-slot="field-icon" className={className}>
            <OptionIcon icon={shown} />
          </span>
        ) : null;
      }}
    </Value>
  );
}

/** The picked item's label, with its detail if it has one; or the placeholder: what to pick, like "Pick a card". */
function Value({ placeholder, className }: { placeholder?: string; className?: string }) {
  const { options, list, variant, width, search } = useContext(SelectContext);
  const s = selectStyles({ variant, width: width ?? (variant === "ghost" ? "fit" : "full") });
  if (search != null) {
    // The combobox's value renders no element of its own, so the span here takes the value's place.
    return (
      <SearchBase.Value>
        {(value: string | null) => {
          const option = value == null ? undefined : list.find((o) => o.value === value);
          if (!option) return <span data-placeholder="" className={s.value({ className })}>{placeholder}</span>;
          return (
            <span className={s.value({ className })}>
              <span className={s.rich()}>
                <span className={s.label()}>{option.label}</span>
                <OptionDetail detail={option.detail} />
              </span>
            </span>
          );
        }}
      </SearchBase.Value>
    );
  }
  if (options.size === 0) return <Base.Value placeholder={placeholder} className={s.value({ className })} />;
  return (
    <Base.Value placeholder={placeholder} className={s.value({ className })}>
      {(value: string | null) => {
        const option = value == null ? undefined : options.get(value);
        if (!option) return placeholder ? <span className="text-neutral-subtle-default">{placeholder}</span> : null;
        return (
          <span className={s.rich()}>
            <span className={s.label()}>{option.label}</span>
            <OptionDetail detail={option.detail} />
          </span>
        );
      }}
    </Base.Value>
  );
}

/** The caret at the end of the trigger. */
function Icon({ className, children }: { className?: string; children?: ReactNode }) {
  // An icon at the right edge: the trigger's right padding tightens around it, as on a field. A ghost
  // trigger reads as a button that opens a list, so it takes a plain caret.
  const { variant, search } = useContext(SelectContext);
  const Caret = (search != null ? SearchBase.Icon : Base.Icon) as typeof Base.Icon;
  return (
    <Caret data-slot="field-icon-right" className={selectStyles().icon({ className })}>
      {children ?? (variant === "ghost" ? <CaretDown aria-hidden /> : <CaretUpDown aria-hidden />)}
    </Caret>
  );
}

export type SelectPopupProps = {
  className?: string;
  /** The Select.Items. With search, leave them out: the popup renders the items from Select.Root's `items`, filtered. */
  children?: ReactNode;
  sideOffset?: number;
  /** With search, shown when nothing matches what's typed. Say what was searched: "No currencies match". */
  empty?: ReactNode;
};

/** The list: in a portal, under the trigger, at least as wide as it. With search, the field on top and the list filtered under it. */
function Popup({ className, children, sideOffset = 4, empty = "No matches" }: SelectPopupProps) {
  const { list, search } = useContext(SelectContext);
  const s = selectStyles();
  if (search != null) {
    return (
      <SearchBase.Portal>
        <SearchBase.Positioner align="start" sideOffset={sideOffset} className="z-50 outline-none">
          <SearchBase.Popup className={s.searchPopup({ className })}>
            <div className={s.search()}>
              <MagnifyingGlass aria-hidden />
              <SearchBase.Input placeholder={search} aria-label={search} className={s.searchInput()} />
            </div>
            <ListScroll>
              <SearchBase.Empty className={s.empty()}>{empty}</SearchBase.Empty>
              <SearchBase.List className="flex flex-col outline-none">
                {(option: ListOption) => (
                  <Item key={option.value} value={option.value} disabled={option.disabled} icon={option.icon} detail={option.detail}>
                    {option.label}
                  </Item>
                )}
              </SearchBase.List>
            </ListScroll>
          </SearchBase.Popup>
        </SearchBase.Positioner>
      </SearchBase.Portal>
    );
  }
  return (
    <Base.Portal>
      <Base.Positioner alignItemWithTrigger={false} align="start" sideOffset={sideOffset} className="z-50 outline-none">
        <Base.Popup className={selectStyles().popup({ className })}>
          <ListScroll>
            <Base.List className="flex flex-col outline-none">{children}</Base.List>
          </ListScroll>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

export type SelectItemProps = Omit<ComponentProps<typeof Base.Item>, "className" | "children"> & {
  /** A Phosphor icon before the label. Defaults to the option's in Select.Root's `items`. */
  icon?: OptionIconValue;
  /** A short figure after the label, like a balance. Defaults to the option's in `items`. */
  detail?: string;
  className?: string;
  children: ReactNode;
};

/** One option: its icon, label and detail, and a check when it's picked. */
function Item({ icon, detail, className, children, ...props }: SelectItemProps) {
  const { size, options, search } = useContext(SelectContext);
  const s = selectStyles({ size: size ?? "lg" });
  const option = typeof props.value === "string" ? options.get(props.value) : undefined;
  const Icon = icon ?? option?.icon;
  const figure = detail ?? option?.detail;
  if (search != null) {
    return (
      <SearchBase.Item value={props.value} disabled={props.disabled} className={s.item({ className })}>
        <span className={s.rich()}>
          <OptionIcon icon={Icon} />
          <span className={s.label()}>{children}</span>
          <OptionDetail detail={figure} />
        </span>
        <SearchBase.ItemIndicator className={s.indicator()}>
          <Check aria-hidden />
        </SearchBase.ItemIndicator>
      </SearchBase.Item>
    );
  }
  return (
    <Base.Item className={s.item({ className })} {...props}>
      <span className={s.rich()}>
        <OptionIcon icon={Icon} />
        <Base.ItemText className={s.label()}>{children}</Base.ItemText>
        <OptionDetail detail={figure} />
      </span>
      <Base.ItemIndicator className={s.indicator()}>
        <Check aria-hidden />
      </Base.ItemIndicator>
    </Base.Item>
  );
}

function Group({ children, className }: { children: ReactNode; className?: string }) {
  return <Base.Group className={className}>{children}</Base.Group>;
}

function GroupLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <Base.GroupLabel className={selectStyles().groupLabel({ className })}>{children}</Base.GroupLabel>;
}

function Separator({ className }: { className?: string }) {
  return <Base.Separator className={selectStyles().separator({ className })} />;
}

/** The select, as compound parts. */
export const Select = { Root, Trigger, Value, Icon, Popup, Item, Group, GroupLabel, Separator };
