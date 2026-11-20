"use client";

// Tabs: switch between views of the same thing, each in its own panel, like
// a canvas's Overview and Activity. To switch a value instead (a filter, a
// theme), use SegmentedControl.
//
//   <Tabs defaultValue="all">
//     <TabList>
//       <Tab value="all" count={18}>All</Tab>
//       <Tab value="mine">Assigned to me</Tab>
//     </TabList>
//     <TabPanel value="all">…</TabPanel>
//   </Tabs>

import { Tabs as Base } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { cn } from "../lib/tv";

export const Tabs = Base.Root;

export function TabList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Base.List className={cn("relative flex items-center gap-4 border-b border-divider-primary", className)}>
      {children}
      <Base.Indicator className="absolute -bottom-px left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-inverse-primary transition-[left,width] duration-(--duration-base) motion-reduce:transition-none" />
    </Base.List>
  );
}

export type TabProps = {
  value: string;
  children: ReactNode;
  /** A count after the label. */
  count?: number;
  disabled?: boolean;
  className?: string;
};

export function Tab({ value, children, count, disabled, className }: TabProps) {
  return (
    <Base.Tab
      value={value}
      disabled={disabled}
      className={cn(
        "flex items-center gap-1.5 py-2 text-label-14 text-secondary transition outline-none select-none hover:text-primary focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-focus data-active:text-primary data-disabled:text-disabled",
        className,
      )}
    >
      {children}
      {count !== undefined ? <span className="text-label-12 text-tertiary tabular-nums">{count}</span> : null}
    </Base.Tab>
  );
}

export function TabPanel({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  return (
    <Base.Panel value={value} className={cn("outline-none", className)}>
      {children}
    </Base.Panel>
  );
}
