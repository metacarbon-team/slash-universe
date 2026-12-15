"use client";

// Tabs: Slash's tabs. Views of the same thing, each in its own panel, under a row of tabs with an
// underline on the current one, 48px tall (36px small). A count goes after a tab's label as a
// Counter. orientation="vertical" stacks them in a column, the line on the left, beside the panel.
//
//   <Tabs.Root defaultValue="action-required" size="md">
//     <Tabs.List>
//       <Tabs.Tab value="action-required">
//         Action required <Counter color="accent">3</Counter>
//       </Tabs.Tab>
//       <Tabs.Tab value="completed">Completed</Tabs.Tab>
//     </Tabs.List>
//     <Tabs.Panel value="action-required">…</Tabs.Panel>
//   </Tabs.Root>
//
// Segmented, the tabs share a track that fills the width, like the sections of a form in a dialog:
//
//   <Tabs.Root defaultValue="details" variant="segmented">
//     <Tabs.List>
//       <Tabs.Tab value="details" icon={ListStar}>Main details</Tabs.Tab>
//       <Tabs.Tab value="limits" icon={ListChecks}>Limits</Tabs.Tab>
//     </Tabs.List>
//     …
//   </Tabs.Root>

import { Tabs as Base } from "@base-ui/react/tabs";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { tv, type VariantProps } from "../lib/tv";

export const tabsStyles = tv({
  slots: {
    root: "",
    // Tabs 8px apart. The divider, when on, is a hairline under the row; the underline covers it.
    list: [
      "relative flex flex-row items-center gap-2 overflow-x-auto [scrollbar-width:none]",
      "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-(--border-color-neutral-normal-default) after:content-[''] not-data-divider:after:hidden",
    ],
    // Slash's tab: as tall as its row, no padding of its own; the wrapper inside takes the hover fill.
    tab: [
      "group/tab relative flex cursor-pointer items-center whitespace-nowrap outline-none",
      "typography-body-medium text-neutral-subtle-default hover:text-neutral-subtle-hover data-active:text-neutral-normal-active",
      "data-disabled:cursor-not-allowed data-disabled:text-neutral-normal-disabled",
      "data-[color=danger]:text-danger-subtle-default data-[color=danger]:hover:text-danger-subtle-hover data-[color=danger]:data-active:text-danger-normal-active data-[color=danger]:data-disabled:text-danger-normal-disabled",
    ],
    // Icon and label 4px apart, a counter 8px after; 4px around, the 4px corners and the hover fill.
    wrapper: [
      "flex items-center gap-1 rounded-xs p-1 *:data-[slot=counter]:ms-1",
      "transition-colors duration-100 ease-out group-hover/tab:transition-none",
      "group-hover/tab:not-group-data-active/tab:not-group-data-disabled/tab:bg-neutral-normal-hover",
      "group-data-[color=danger]/tab:group-hover/tab:not-group-data-active/tab:not-group-data-disabled/tab:bg-danger-subtle-hover",
      "group-focus-visible/tab:outline-2 group-focus-visible/tab:outline-offset-1 group-focus-visible/tab:outline-focus",
    ],
    // The current tab's 2px line, darkest neutral, or danger's under a danger tab.
    indicator: [
      "absolute bottom-0 left-(--active-tab-left) z-10 h-0 w-(--active-tab-width) border-b-2 border-neutral-bolder-active transition-[left,width,top,height] duration-100 ease-out motion-reduce:transition-none",
      "in-[[data-list]:has([data-active][data-color=danger])]:border-danger-bolder-active",
    ],
    icon: "size-icons-md shrink-0",
    panel: "outline-none",
  },
  variants: {
    size: {
      sm: { tab: "h-9" },
      md: { tab: "h-12" },
      content: { tab: "h-auto" },
    },
    // Compact: the label sits flush with what's above it, like a page title, with 16px between tabs.
    spacing: {
      default: {},
      compact: { list: "gap-4", wrapper: "px-0" },
    },
    // The selected tab's underline: the default, or bold, the darkest neutral there is.
    indicator: {
      default: {},
      bold: { indicator: "border-neutral-boldest-default" },
    },
    // Vertical: a column of tabs, the line on the left, like settings' sections beside their panel.
    orientation: {
      horizontal: {},
      vertical: {
        root: "flex items-start gap-6",
        list: "shrink-0 flex-col items-stretch gap-0.5 overflow-visible after:inset-x-auto after:inset-y-0 after:left-0 after:h-auto after:w-px",
        tab: "h-9 ps-3",
        indicator: "top-(--active-tab-top) bottom-auto left-0 h-(--active-tab-height) w-0 border-b-0 border-l-2",
      },
    },
    // Underline, the default; or segmented: SegmentedControl's look, a 40px track the tabs share
    // evenly, the current one raised. Its size and spacing don't apply.
    variant: {
      underline: {},
      segmented: {
        list: "min-h-0 h-10 w-full gap-0 overflow-visible rounded-md bg-neutral-prominent-default p-1 shadow-inner-sm after:hidden",
        tab: [
          "h-8 flex-1 justify-center rounded-sm border border-transparent px-1.5 text-neutral-normal-default",
          "transition-colors duration-100 ease-out hover:bg-interactive-neutral-prominent-hover hover:text-neutral-normal-hover hover:transition-none",
          "data-active:border-neutral-normal-default data-active:bg-neutral-subtle-default data-active:text-neutral-prominent-default data-active:shadow-sm",
          "hover:data-active:bg-neutral-subtle-hover",
          focusRing,
        ],
        wrapper: "gap-1.5 p-0 group-hover/tab:not-group-data-active/tab:bg-transparent",
        indicator: "hidden",
      },
    },
  },
  compoundVariants: [{ orientation: "vertical", size: "sm", class: { tab: "h-8" } }],
  defaultVariants: { size: "md", spacing: "default", indicator: "default", orientation: "horizontal", variant: "underline" },
});

type TabsVariants = VariantProps<typeof tabsStyles>;
const TabsContext = createContext<TabsVariants & { divider?: boolean }>({});

export type TabsRootProps = Omit<ComponentProps<typeof Base.Root>, "className" | "orientation"> &
  TabsVariants & {
    /** A hairline under the row, or beside a vertical column. PageHeader.Tabs draws its own. */
    divider?: boolean;
    className?: string;
  };

function Root({ size, spacing, indicator, orientation, variant, divider, className, children, ...props }: TabsRootProps) {
  return (
    <TabsContext.Provider value={{ size, spacing, indicator, orientation, variant, divider }}>
      <Base.Root orientation={orientation ?? "horizontal"} className={tabsStyles({ orientation }).root({ className })} {...props}>
        {children}
      </Base.Root>
    </TabsContext.Provider>
  );
}

/** The row of tabs, with the underline that slides to the current one. */
function List({ className, children }: { className?: string; children: ReactNode }) {
  const { divider, ...variants } = useContext(TabsContext);
  const s = tabsStyles(variants);
  return (
    <Base.List data-list="" data-divider={divider ? "" : undefined} className={s.list({ className })}>
      {children}
      <Base.Indicator className={s.indicator()} />
    </Base.List>
  );
}

export type TabsTabProps = {
  value: string;
  /** A Phosphor icon before the label, by its component: `icon={ListChecks}`. */
  icon?: PhosphorIcon;
  /** Danger, for a view of things that failed, like declined payments. */
  color?: "neutral" | "danger";
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

function Tab({ value, icon: Icon, color = "neutral", disabled, className, children }: TabsTabProps) {
  const { divider: _divider, ...variants } = useContext(TabsContext);
  const s = tabsStyles(variants);
  return (
    <Base.Tab value={value} disabled={disabled} data-color={color === "danger" ? "danger" : undefined} className={s.tab({ className })}>
      <span className={s.wrapper()}>
        {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
        {children}
      </span>
    </Base.Tab>
  );
}

function Panel({ value, keepMounted, className, children }: { value: string; keepMounted?: boolean; className?: string; children: ReactNode }) {
  return (
    <Base.Panel value={value} keepMounted={keepMounted} className={tabsStyles().panel({ className })}>
      {children}
    </Base.Panel>
  );
}

/** The tabs, as compound parts. */
export const Tabs = { Root, List, Tab, Panel };
