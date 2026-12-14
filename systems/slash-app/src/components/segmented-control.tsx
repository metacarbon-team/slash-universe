"use client";

// SegmentedControl: Slash's segmented control, which its UI kit calls a toggle group. Pick one of two
// to five options that change what a view shows, like a list or a board, or which period a chart
// covers. One option is always on. SegmentedControl.Root is the track and names the choice;
// each SegmentedControl.Item is one option, with text, an icon, or an icon alone with a label.
//
//   <SegmentedControl.Root aria-label="Period" defaultValue="month">
//     <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
//     <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
//     <SegmentedControl.Item value="quarter">Quarter</SegmentedControl.Item>
//   </SegmentedControl.Root>
//
//   <SegmentedControl.Item value="board" icon={Kanban} label="Board" />

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseGroup } from "@base-ui/react/toggle-group";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, forwardRef, useContext, useState, type ReactNode } from "react";
import { floating, focusRing, popupMotion } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";

export const segmentedControlStyles = tv({
  slots: {
    // The track: a well, pressed into the surface.
    root: "inline-flex w-fit shrink-0 items-center rounded-md bg-neutral-prominent-default shadow-inner-sm",
    // An option. Off, it's text on the track; on, a raised segment with a border and a small shadow.
    item: [
      "flex shrink-0 cursor-pointer items-center justify-center rounded-sm border border-transparent whitespace-nowrap select-none",
      "text-neutral-normal-default transition-colors duration-100 ease-out hover:transition-none",
      "hover:not-data-disabled:bg-interactive-neutral-prominent-hover hover:not-data-disabled:text-neutral-normal-hover",
      "active:not-data-disabled:bg-interactive-neutral-prominent-active",
      "data-pressed:border-neutral-normal-default data-pressed:bg-neutral-subtle-default data-pressed:text-neutral-prominent-default data-pressed:shadow-sm",
      "hover:data-pressed:not-data-disabled:bg-neutral-subtle-hover hover:data-pressed:not-data-disabled:text-neutral-prominent-default",
      "active:data-pressed:not-data-disabled:bg-neutral-normal-active",
      "data-disabled:cursor-not-allowed data-disabled:text-neutral-normal-disabled",
      "data-disabled:data-pressed:text-neutral-prominent-disabled data-disabled:data-pressed:shadow-none",
      focusRing,
    ],
    icon: "shrink-0",
  },
  variants: {
    size: {
      sm: { root: "h-6 rounded-sm p-0.5", item: "h-5 gap-1 rounded-xs px-1.5 typography-caption-medium", icon: "size-icons-sm" },
      md: { root: "h-8 p-0.5", item: "h-7 gap-1.5 px-1.5 typography-body-medium", icon: "size-icons-md" },
      lg: { root: "h-10 p-1", item: "h-8 gap-1.5 px-1.5 typography-body-medium", icon: "size-icons-md" },
    },
    // An icon alone: a square segment.
    iconOnly: { true: { item: "px-0" } },
    fullWidth: { true: { root: "flex w-full", item: "flex-1" } },
  },
  compoundVariants: [
    { size: "sm", iconOnly: true, class: { item: "w-5" } },
    { size: "md", iconOnly: true, class: { item: "w-7" } },
    { size: "lg", iconOnly: true, class: { item: "w-8" } },
  ],
  defaultVariants: { size: "md", iconOnly: false, fullWidth: false },
});

type Variants = VariantProps<typeof segmentedControlStyles>;
export type SegmentedControlSize = NonNullable<Variants["size"]>;

const SegmentedContext = createContext<{ size: SegmentedControlSize; fullWidth: boolean }>({ size: "md", fullWidth: false });

export type SegmentedControlRootProps = Omit<BaseGroup.Props<string>, "value" | "defaultValue" | "onValueChange" | "multiple" | "className" | "render"> & {
  /** The option that's on. Controlled with `onValueChange`; or set `defaultValue`. */
  value?: string;
  /** The option that's on to start, uncontrolled. */
  defaultValue?: string;
  /** Called with the option turned on. Clicking the one that's on does nothing: one is always on. */
  onValueChange?: (value: string) => void;
  /** The height: sm 24px, md 32px, the default, lg 40px. */
  size?: SegmentedControlSize;
  /** Fill the width, the options sharing it evenly. */
  fullWidth?: boolean;
  className?: string;
};

/** The track and the choice. Name it with aria-label, like Period or View. */
function Root({ value, defaultValue, onValueChange, size = "md", fullWidth = false, className, children, ...props }: SegmentedControlRootProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const s = segmentedControlStyles({ size, fullWidth });
  return (
    <SegmentedContext.Provider value={{ size, fullWidth }}>
      <BaseGroup<string>
        value={current === undefined ? [] : [current]}
        onValueChange={(next) => {
          // One option is always on: a click on the one that's on empties the group, so it's ignored.
          const picked = next[0];
          if (picked === undefined) return;
          setInner(picked);
          onValueChange?.(picked);
        }}
        className={s.root({ className })}
        {...props}
      >
        {children}
      </BaseGroup>
    </SegmentedContext.Provider>
  );
}

export type SegmentedControlItemProps = Omit<Toggle.Props<string>, "value" | "pressed" | "defaultPressed" | "onPressedChange" | "className" | "children" | "render" | "aria-label"> & {
  /** What the option stands for, unique in the group. */
  value: string;
  /** A Phosphor icon, by its component, before the text: `icon={Kanban}`. */
  icon?: PhosphorIcon;
  /** Names an option that's an icon alone: its accessible name, and a tooltip. Required without text. */
  label?: string;
  /** The option's text, in sentence case. Leave it out for an icon alone. */
  children?: ReactNode;
  className?: string;
};

/** One option. Text, an icon and text, or an icon alone with a label. */
const Item = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(function Item({ icon: Icon, label, className, children, ...props }, ref) {
  const ctx = useContext(SegmentedContext);
  const iconOnly = !children && Boolean(Icon);
  const s = segmentedControlStyles({ size: ctx.size, fullWidth: ctx.fullWidth, iconOnly });
  const toggle = (
    <Toggle<string> ref={ref} aria-label={iconOnly ? label : undefined} className={s.item({ className })} {...props}>
      {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
      {children}
    </Toggle>
  );
  if (!iconOnly || !label) return toggle;
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={150} render={toggle} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side="top" sideOffset={6} className="z-50">
          <BaseTooltip.Popup className={cn(floating, popupMotion, "px-2 py-1 typography-caption-regular text-neutral-normal-default data-instant:transition-none")}>
            {label}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
});

export const SegmentedControl = { Root, Item };
