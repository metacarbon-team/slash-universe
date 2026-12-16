"use client";

// Tabs: Slash's tabs. Views of the same thing, each in its own panel, under a row of tabs with an
// underline on the current one, 48px tall. A count goes after a tab's label with
// counter, neutral unless counterColor says. Without a divider, outside a page header, the tabs are
// filled like ghost buttons, the current one filled; orientation="vertical" stacks them beside the panel.
//
//   <Tabs.Root defaultValue="action-required">
//     <Tabs.List>
//       <Tabs.Tab value="action-required" counter={3} counterColor="accent">
//         Action required
//       </Tabs.Tab>
//       <Tabs.Tab value="completed">Completed</Tabs.Tab>
//     </Tabs.List>
//     <Tabs.Panel value="action-required">…</Tabs.Panel>
//   </Tabs.Root>

import { Tabs as Base } from "@base-ui/react/tabs";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { Counter, type counterStyles } from "./counter";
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
      "group/tab relative flex h-12 cursor-pointer items-center whitespace-nowrap outline-none",
      "typography-body-medium text-neutral-subtle-default hover:text-neutral-subtle-hover data-active:text-neutral-normal-active",
      "data-disabled:cursor-not-allowed data-disabled:text-neutral-normal-disabled",
      "data-[color=danger]:text-danger-subtle-default data-[color=danger]:hover:text-danger-subtle-hover data-[color=danger]:data-active:text-danger-normal-default data-[color=danger]:data-disabled:text-danger-normal-disabled",
    ],
    // Icon and label 4px apart, a counter 8px after; 8px at the sides and 4px above and below, 4px
    // after a counter so it sits evenly in the fill; the 4px corners and the hover fill.
    wrapper: [
      "flex items-center gap-1 rounded-xs px-2 py-1 has-data-[slot=counter]:pe-1 *:data-[slot=counter]:ms-1",
      "transition-colors duration-100 ease-out group-hover/tab:transition-none",
      "group-hover/tab:not-group-data-active/tab:not-group-data-disabled/tab:bg-neutral-normal-hover",
      "group-data-[color=danger]/tab:group-hover/tab:not-group-data-active/tab:not-group-data-disabled/tab:bg-danger-subtle-hover",
      "group-focus-visible/tab:outline-2 group-focus-visible/tab:outline-offset-1 group-focus-visible/tab:outline-focus",
    ],
    // The current tab's 2px line, darkest neutral, or danger's under a danger tab.
    indicator: [
      "absolute bottom-0 left-(--active-tab-left) z-10 h-0 w-(--active-tab-width) border-b-2 border-neutral-bolder-active transition-[left,width,top,height] duration-100 ease-out motion-reduce:transition-none",
      "in-[[data-list]:has([data-active][data-color=danger])]:border-danger-bolder-default",
    ],
    icon: "size-icons-md shrink-0",
    panel: "outline-none",
  },
  variants: {
    // Vertical: a column of filled tabs beside their panel, like settings' sections or a flow's steps.
    orientation: {
      horizontal: {},
      vertical: {
        root: "flex items-start gap-6",
        list: "shrink-0 flex-col items-stretch gap-1 overflow-visible",
      },
    },
    // Filled tabs, like ghost buttons: no rail and no line, the current one takes a fill and prominent
    // text, a count right after the label. Vertical tabs, and a horizontal row without a divider, like
    // tabs inside a popover. Page tabs keep the underline. The fill hugs the content: in a column the
    // tab spans the row, so hovering anywhere on it fills the content's box.
    filled: {
      false: {},
      true: {
        list: "after:hidden",
        tab: "h-8 data-active:text-neutral-prominent-default",
        wrapper: [
          // A 32px Button's layout: 8px sides, 4px between icon and label, its radius; 6px after a counter.
          "h-full gap-1 rounded-sm px-2 py-0 has-data-[slot=counter]:pe-1.5",
          "group-hover/tab:not-group-data-active/tab:not-group-data-disabled/tab:bg-interactive-neutral-normal-hover",
          "group-data-active/tab:bg-interactive-neutral-prominent-hover group-data-[color=danger]/tab:group-data-active/tab:bg-danger-subtle-hover",
          "group-focus-visible/tab:outline-offset-0",
        ],
        indicator: "hidden",
      },
    },
  },
  defaultVariants: { orientation: "horizontal" },
});

type TabsVariants = VariantProps<typeof tabsStyles>;
type CounterColor = NonNullable<VariantProps<typeof counterStyles>["color"]>;
const TabsContext = createContext<TabsVariants & { divider?: boolean }>({});
/** Set by PageHeader.Tabs: page tabs keep the underline, though the header draws their divider. */
export const PageTabsContext = createContext(false);

export type TabsRootProps = Omit<ComponentProps<typeof Base.Root>, "className" | "orientation" | "filled"> &
  Omit<TabsVariants, "filled"> & {
    /** A hairline under the row, with the underline on the current tab. Without it, a horizontal row is filled, like tabs inside a popover. PageHeader.Tabs draws its own and keeps the underline. */
    divider?: boolean;
    className?: string;
  };

function Root({ orientation, divider, className, children, ...props }: TabsRootProps) {
  const pageTabs = useContext(PageTabsContext);
  const filled = orientation === "vertical" || (!divider && !pageTabs);
  return (
    <TabsContext.Provider value={{ orientation, divider, filled }}>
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
  /** A count after the label, like 3. Shown as a Counter. */
  counter?: number | string;
  /** The counter's color: neutral by default; accent when the items need attention, danger for failures. */
  counterColor?: CounterColor;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

function Tab({ value, icon: Icon, color = "neutral", counter, counterColor = "neutral", disabled, className, children }: TabsTabProps) {
  const { divider: _divider, ...variants } = useContext(TabsContext);
  const s = tabsStyles(variants);
  return (
    <Base.Tab value={value} disabled={disabled} data-color={color === "danger" ? "danger" : undefined} className={s.tab({ className })}>
      <span className={s.wrapper()}>
        {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
        {children}
        {counter != null && counter !== "" ? <Counter color={counterColor}>{counter}</Counter> : null}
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
