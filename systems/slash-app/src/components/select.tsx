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

import { Select as Base } from "@base-ui/react/select";
import { CaretDown, CaretUpDown, Check } from "@phosphor-icons/react";
import { createContext, forwardRef, useContext, useMemo, type ComponentProps, type ReactNode } from "react";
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
      sm: { item: "rounded-xs py-1 pr-2 pl-2 typography-button-small" },
    },
    // Ghost: no edge, fill or shadow until hovered, as wide as its value, like the currency beside a
    // bill's total. Slash's ghost dropdown: a ghost-neutral button that opens a list.
    variant: {
      default: {},
      ghost: {
        trigger: [
          "w-fit gap-1 text-neutral-prominent-default hover:bg-interactive-neutral-normal-hover data-[popup-open]:bg-interactive-neutral-normal-hover",
          "hover:transition-none has-[:disabled]:text-neutral-normal-disabled",
        ],
        value: "flex-none",
      },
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
type SelectContextValue = { size?: FieldSize; validationState?: ValidationState; variant?: SelectVariant; options: Map<string, ListOption> };
const SelectContext = createContext<SelectContextValue>({ options: new Map() });

/** An option: `{ value, label }`, and an icon and a detail, like an account's balance, if they help. */
export type SelectOption = ListOption;

export type SelectRootProps = ComponentProps<typeof Base.Root> & {
  /** The trigger's height, if it isn't in an Input.Root: lg 40px, md 32px, sm 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
  /** default: a field. ghost: no edge or fill until hovered, as wide as its value, for a picker inside text or a row, like a total's currency. */
  variant?: SelectVariant;
};

function Root({ size, validationState, variant, children, ...props }: SelectRootProps) {
  // Options with an icon or a detail: the trigger and each item show them.
  const items = props.items;
  const options = useMemo(() => new Map(Array.isArray(items) ? (items as ListOption[]).filter((o) => o.icon || o.detail).map((o) => [o.value, o]) : []), [items]);
  return (
    <SelectContext.Provider value={{ size, validationState, variant, options }}>
      <Base.Root {...props}>{children}</Base.Root>
    </SelectContext.Provider>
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
  const f = fieldStyles({ size, validationState, variant });
  return (
    <Base.Trigger
      ref={ref}
      id={id ?? (inGroup ? undefined : field?.id)}
      aria-invalid={validationState === "error" || undefined}
      className={cn(f.frame(), selectStyles({ size, variant }).trigger(), focusRing, className)}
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
    </Base.Trigger>
  );
});

/** The leading icon: the picked option's, or the trigger's own while nothing is picked. The field's left padding tightens around it. */
function LeadIcon({ icon, className }: { icon?: OptionIconValue; className?: string }) {
  const { options } = useContext(SelectContext);
  if (!icon && ![...options.values()].some((o) => o.icon)) return null;
  return (
    <Base.Value>
      {(value: string | null) => {
        const shown = (value == null ? undefined : options.get(value)?.icon) ?? icon;
        return shown ? (
          <span data-slot="field-icon" className={className}>
            <OptionIcon icon={shown} />
          </span>
        ) : null;
      }}
    </Base.Value>
  );
}

/** The picked item's label, with its detail if it has one; or the placeholder: what to pick, like "Pick a card". */
function Value({ placeholder, className }: { placeholder?: string; className?: string }) {
  const { options, variant } = useContext(SelectContext);
  const s = selectStyles({ variant });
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
  const { variant } = useContext(SelectContext);
  return (
    <Base.Icon data-slot="field-icon-right" className={selectStyles().icon({ className })}>
      {children ?? (variant === "ghost" ? <CaretDown aria-hidden /> : <CaretUpDown aria-hidden />)}
    </Base.Icon>
  );
}

/** The list: in a portal, under the trigger, at least as wide as it. */
function Popup({ className, children, sideOffset = 4 }: { className?: string; children: ReactNode; sideOffset?: number }) {
  return (
    <Base.Portal>
      <Base.Positioner alignItemWithTrigger={false} align="start" sideOffset={sideOffset} className="z-50 outline-none">
        <Base.Popup className={selectStyles().popup({ className })}>
          <Base.List>{children}</Base.List>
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
  const { size, options } = useContext(SelectContext);
  const s = selectStyles({ size: size ?? "lg" });
  const option = typeof props.value === "string" ? options.get(props.value) : undefined;
  const Icon = icon ?? option?.icon;
  const figure = detail ?? option?.detail;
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
