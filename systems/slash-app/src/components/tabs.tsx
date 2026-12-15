"use client";

// Tabs: Slash's tabs. Views of the same thing, each in its own panel, under a row of tabs with an
// underline on the current one. A count goes after a tab's label as a Counter.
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
    list: "relative flex flex-row items-center overflow-x-auto [scrollbar-width:none]",
    tab: [
      "relative flex cursor-pointer items-center justify-center gap-1 rounded-xs whitespace-nowrap",
      "typography-body-medium text-neutral-subtle-default hover:text-neutral-subtle-hover data-active:text-neutral-prominent-active",
      "transition-colors duration-100 ease-out hover:bg-neutral-normal-hover hover:transition-none",
      "data-disabled:cursor-not-allowed data-disabled:text-neutral-subtle-disabled data-disabled:hover:bg-transparent",
      focusRing,
    ],
    indicator: "absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) transition-[left,width] duration-100 ease-out motion-reduce:transition-none",
    icon: "size-icons-md shrink-0",
    panel: "outline-none",
  },
  variants: {
    size: {
      sm: { tab: "h-7" },
      md: { list: "min-h-12", tab: "h-9" },
      content: { tab: "h-auto" },
    },
    spacing: {
      default: { tab: "px-2" },
      compact: { tab: "px-0" },
    },
    // The selected tab's underline: the default weight, or bold, the darkest neutral.
    indicator: {
      default: { indicator: "bg-neutral-bold-active" },
      bold: { indicator: "bg-neutral-boldest-default" },
    },
    // Underline, the default; or segmented: SegmentedControl's look, a 40px track the tabs share
    // evenly, the current one raised. Its size and spacing don't apply.
    variant: {
      underline: {},
      segmented: {
        list: "min-h-0 h-10 w-full gap-0 overflow-visible rounded-md bg-neutral-prominent-default p-1 shadow-inner-sm",
        tab: [
          "h-8 flex-1 gap-1.5 rounded-sm border border-transparent px-1.5 text-neutral-normal-default",
          "hover:bg-interactive-neutral-prominent-hover hover:text-neutral-normal-hover",
          "data-active:border-neutral-normal-default data-active:bg-neutral-subtle-default data-active:text-neutral-prominent-default data-active:shadow-sm",
          "hover:data-active:bg-neutral-subtle-hover",
        ],
        indicator: "hidden",
      },
    },
  },
  defaultVariants: { size: "md", spacing: "default", indicator: "default", variant: "underline" },
});

type TabsVariants = VariantProps<typeof tabsStyles>;
const TabsContext = createContext<TabsVariants>({});

export type TabsRootProps = Omit<ComponentProps<typeof Base.Root>, "className" | "orientation"> & TabsVariants & { className?: string };

function Root({ size, spacing, indicator, variant, className, children, ...props }: TabsRootProps) {
  return (
    <TabsContext.Provider value={{ size, spacing, indicator, variant }}>
      <Base.Root className={tabsStyles().root({ className })} {...props}>
        {children}
      </Base.Root>
    </TabsContext.Provider>
  );
}

/** The row of tabs, with the underline that slides to the current one. */
function List({ className, children }: { className?: string; children: ReactNode }) {
  const variants = useContext(TabsContext);
  const s = tabsStyles(variants);
  return (
    <Base.List className={s.list({ className })}>
      {children}
      <Base.Indicator className={s.indicator()} />
    </Base.List>
  );
}

export type TabsTabProps = {
  value: string;
  /** A Phosphor icon before the label, by its component: `icon={ListChecks}`. */
  icon?: PhosphorIcon;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

function Tab({ value, icon: Icon, disabled, className, children }: TabsTabProps) {
  const variants = useContext(TabsContext);
  const s = tabsStyles(variants);
  return (
    <Base.Tab value={value} disabled={disabled} className={s.tab({ className })}>
      {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
      {children}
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
