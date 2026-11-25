"use client";

// Select: Slash's SelectV2. Pick one from a list. The trigger looks like an Input field; in an
// Input.Root it takes the field's label, size and state.
//
//   <Input.Root>
//     <Input.Label>Card</Input.Label>
//     <Select.Root items={cards} defaultValue="ops">
//       <Select.Trigger>
//         <Select.Value placeholder="Pick a card" />
//         <Select.Icon />
//       </Select.Trigger>
//       <Select.Content>
//         {cards.map((c) => <Select.Item key={c.value} value={c.value}>{c.label}</Select.Item>)}
//       </Select.Content>
//     </Select.Root>
//   </Input.Root>

import { Select as Base } from "@base-ui/react/select";
import { CaretUpDown, Check } from "@phosphor-icons/react";
import { createContext, forwardRef, useContext, type ComponentProps, type ReactNode } from "react";
import { floating, focusRing, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { fieldStyles, useInputRoot, type FieldSize, type ValidationState } from "./input";

export const selectStyles = tv({
  slots: {
    trigger: "cursor-default justify-between text-left select-none",
    value: "min-w-0 flex-1 truncate data-placeholder:text-neutral-subtle-default",
    icon: "flex text-neutral-normal-default [&_svg]:size-icons-sm",
    popup: [floating, popupMotion, "flex max-h-(--available-height) min-w-(--anchor-width) flex-col overflow-y-auto p-1"],
    item: [
      "grid cursor-default grid-cols-[1fr_0.75rem] items-center gap-2 rounded-sm py-2 pr-2 pl-2.5 outline-none select-none",
      "typography-body-regular text-neutral-prominent-default",
      "transition-colors duration-100 ease-out data-highlighted:bg-interactive-neutral-normal-hover data-highlighted:transition-none",
      "data-selected:bg-interactive-accent-normal-default data-disabled:cursor-not-allowed data-disabled:opacity-50",
    ],
    indicator: "flex items-center justify-center [&_svg]:size-icons-xs [&_svg]:fill-icon-accent-normal-default",
    groupLabel: "cursor-default py-1 pr-4 pl-2 typography-caption-medium text-neutral-normal-default select-none",
    separator: "mx-2 my-1 h-px bg-neutral-muted-default",
  },
  variants: {
    size: {
      regular: {},
      sm: {},
      xs: { item: "rounded-xs py-1 pr-2 pl-2 typography-button-small" },
    },
  },
  defaultVariants: { size: "regular" },
});

type SelectContextValue = { size?: FieldSize; validationState?: ValidationState };
const SelectContext = createContext<SelectContextValue>({});

export type SelectRootProps = ComponentProps<typeof Base.Root> & {
  /** The trigger's height, if it isn't in an Input.Root: regular 40px, sm 32px, xs 24px. */
  size?: FieldSize;
  validationState?: ValidationState;
};

function Root({ size, validationState, children, ...props }: SelectRootProps) {
  return (
    <SelectContext.Provider value={{ size, validationState }}>
      <Base.Root {...props}>{children}</Base.Root>
    </SelectContext.Provider>
  );
}

export type SelectTriggerProps = Omit<ComponentProps<typeof Base.Trigger>, "className" | "children"> & { className?: string; children?: ReactNode };

/** The field that opens the list. With no children, it shows the value and the caret. */
const Trigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function Trigger({ className, children, id, ...props }, ref) {
  const ctx = useContext(SelectContext);
  const field = useInputRoot();
  const size = ctx.size ?? field?.size ?? "regular";
  const validationState = ctx.validationState ?? field?.validationState ?? "default";
  const f = fieldStyles({ size, validationState });
  return (
    <Base.Trigger
      ref={ref}
      id={id ?? field?.id}
      aria-invalid={validationState === "error" || undefined}
      className={cn(f.frame(), selectStyles().trigger(), focusRing, className)}
      {...props}
    >
      {children ?? (
        <>
          <Value />
          <Icon />
        </>
      )}
    </Base.Trigger>
  );
});

/** The picked item's label, or the placeholder: what to pick, like "Pick a card". */
function Value({ placeholder, className }: { placeholder?: string; className?: string }) {
  return <Base.Value placeholder={placeholder} className={selectStyles().value({ className })} />;
}

/** The caret at the end of the trigger. */
function Icon({ className, children }: { className?: string; children?: ReactNode }) {
  return <Base.Icon className={selectStyles().icon({ className })}>{children ?? <CaretUpDown aria-hidden />}</Base.Icon>;
}

/** The list: in a portal, under the trigger, at least as wide as it. */
function Content({ className, children, sideOffset = 4 }: { className?: string; children: ReactNode; sideOffset?: number }) {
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

export type SelectItemProps = Omit<ComponentProps<typeof Base.Item>, "className" | "children"> & { className?: string; children: ReactNode };

/** One option: its label, and a check when it's picked. */
function Item({ className, children, ...props }: SelectItemProps) {
  const { size } = useContext(SelectContext);
  const s = selectStyles({ size: size ?? "regular" });
  return (
    <Base.Item className={s.item({ className })} {...props}>
      <Base.ItemText className="min-w-0 truncate">{children}</Base.ItemText>
      <Base.ItemIndicator className={s.indicator()}>
        <Check aria-hidden weight="bold" />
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

/** Slash's SelectV2, as compound parts. */
export const Select = { Root, Trigger, Value, Icon, Content, Item, Group, GroupLabel, Separator };
