"use client";

// Page header: the top of a page card, in rows. The bar holds the title, with Slash's icon box, and
// the page's actions; under it, a row of stats, the page's tabs, and a toolbar for filters and
// search. Each row is optional, and each draws its own rule, so the header ends on one line.
//
//   <PageHeader.Root>
//     <PageHeader.Bar>
//       <PageHeader.Title icon={Tray}>Action center</PageHeader.Title>
//       <PageHeader.Actions><Button variant="solid-cta">New request</Button></PageHeader.Actions>
//     </PageHeader.Bar>
//     <PageHeader.Stats>
//       <PageHeader.Stat value="$65,162.33" label="to approve" />
//       <PageHeader.Stat value="3" label="requests" />
//     </PageHeader.Stats>
//     <PageHeader.Tabs>
//       <Tabs.Root value={tab} onValueChange={setTab}>
//         <Tabs.List><Tabs.Tab value="action">Action required <Badge size="counter" type="counter" color="accent">3</Badge></Tabs.Tab></Tabs.List>
//       </Tabs.Root>
//     </PageHeader.Tabs>
//     <PageHeader.Toolbar>
//       {filter pills, search}
//       <PageHeader.Actions>{sort}</PageHeader.Actions>
//     </PageHeader.Toolbar>
//   </PageHeader.Root>
//
// For a page under another, put Breadcrumbs in the bar in place of the title.

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { tv } from "../lib/tv";

// A row knows what follows it through :has(+ …): the bar tucks in over stats and tabs, and only the
// header's last row (or the one over tabs, which draw their own) keeps the rule under it.
export const pageHeaderStyles = tv({
  slots: {
    root: "flex flex-col bg-surface-neutral",
    bar: [
      "flex min-w-0 flex-wrap items-center gap-2 border-b border-neutral-normal-default px-6 py-4",
      "[&:has(+[data-slot=page-header-stats])]:border-b-0 [&:has(+[data-slot=page-header-stats])]:pb-2",
      "[&:has(+[data-slot=page-header-tabs])]:border-b-0 [&:has(+[data-slot=page-header-tabs])]:pb-0",
    ],
    title: "flex min-w-0 items-center gap-1.5 typography-title-medium text-neutral-prominent-default",
    // Slash's icon box: the page's icon on a 24px tile.
    titleIcon: "flex size-6 shrink-0 items-center justify-center rounded-sm bg-neutral-prominent-hover text-neutral-prominent-default",
    titleText: "min-w-0 truncate",
    actions: "ml-auto flex shrink-0 items-center gap-2",
    stats: [
      "flex flex-wrap items-center gap-2 border-b border-neutral-normal-default px-6 pb-4 typography-body-medium",
      "[&:has(+[data-slot=page-header-tabs])]:border-b-0 [&:has(+[data-slot=page-header-tabs])]:pb-1",
    ],
    // A dot between stats, from the second on.
    stat: "flex items-center gap-1 not-first:before:pr-1 not-first:before:text-neutral-subtle-default not-first:before:content-['·']",
    statValue: "text-neutral-prominent-default tabular-nums",
    statLabel: "text-neutral-subtle-default",
    // 16px sides: a tab's own 8px padding puts its label in line with the title.
    tabs: "border-b border-neutral-normal-default px-4",
    toolbar: "flex min-w-0 flex-wrap items-center gap-2 border-b border-neutral-normal-default px-6 py-3",
  },
});

const s = pageHeaderStyles();

/** The header, at the top of a page card. Its rows go in order: Bar, Stats, Tabs, Toolbar. */
function Root({ className, ...props }: ComponentPropsWithoutRef<"header">) {
  return <header className={s.root({ className })} {...props} />;
}

/** The top row: the title, or Breadcrumbs, then the page's actions. */
function Bar({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="page-header-bar" className={s.bar({ className })} {...props} />;
}

export type PageHeaderTitleProps = ComponentPropsWithoutRef<"h1"> & {
  /** The page's icon, the one its sidebar item has: `icon={Tray}`. */
  icon?: PhosphorIcon;
};

/** The page's name, its h1, after its icon in Slash's icon box. */
function Title({ icon: Icon, className, children, ...props }: PageHeaderTitleProps) {
  return (
    <h1 className={s.title({ className })} {...props}>
      {Icon ? (
        <span className={s.titleIcon()}>
          <Icon aria-hidden className="size-icons-md" />
        </span>
      ) : null}
      <span className={s.titleText()}>{children}</span>
    </h1>
  );
}

/** Buttons at the end of the bar, the main one last. In the toolbar, controls at its end, like a sort. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={s.actions({ className })} {...props} />;
}

/** Slash's aggregation row: a few figures about what the page lists, under the bar. */
function Stats({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="page-header-stats" className={s.stats({ className })} {...props} />;
}

export type PageHeaderStatProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  /** The figure, like $65,162.33 or 12. */
  value: ReactNode;
  /** What it counts, in lowercase after the figure, like to approve. */
  label: ReactNode;
};

/** One figure and what it counts. A dot sits between two. */
function Stat({ value, label, className, ...props }: PageHeaderStatProps) {
  return (
    <span className={s.stat({ className })} {...props}>
      <span className={s.statValue()}>{value}</span>
      <span className={s.statLabel()}>{label}</span>
    </span>
  );
}

/** The row for the page's tabs: a Tabs.Root with its Tabs.List, and a rule under it. */
function Tabs({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="page-header-tabs" className={s.tabs({ className })} {...props} />;
}

/** The row for filters and search, under the tabs. Wraps when it runs out of room. */
function Toolbar({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="page-header-toolbar" className={s.toolbar({ className })} {...props} />;
}

/** The top of a page card, as compound parts. */
export const PageHeader = { Root, Bar, Title, Actions, Stats, Stat, Tabs, Toolbar };
