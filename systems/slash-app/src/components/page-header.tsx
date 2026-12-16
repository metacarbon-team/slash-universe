"use client";

// Page header: the top of a page card. The bar holds the title, with Slash's icon box, and the
// page's actions; under it go the page's tabs. Each row is optional, and the last draws the rule, so
// the header ends on one line. What filters and sums up a list isn't the page's: it's a Table
// toolbar, over its table.
//
//   <PageHeader.Root>
//     <PageHeader.Bar>
//       <PageHeader.Title icon={Tray}>Action center</PageHeader.Title>
//       <PageHeader.Actions><Button variant="solid-cta">New request</Button></PageHeader.Actions>
//     </PageHeader.Bar>
//     <PageHeader.Tabs>
//       <Tabs.Root value={tab} onValueChange={setTab}>
//         <Tabs.List><Tabs.Tab value="action" counter={3} counterColor="accent">Action required</Tabs.Tab></Tabs.List>
//       </Tabs.Root>
//     </PageHeader.Tabs>
//   </PageHeader.Root>
//
// For a page under another, put Breadcrumbs in the bar in place of the title.

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { ComponentPropsWithoutRef } from "react";
import { tv } from "../lib/tv";
import { PageTabsContext } from "./tabs";

// The bar knows what follows it through :has(+ …): over tabs it tucks in and leaves the rule to them.
export const pageHeaderStyles = tv({
  slots: {
    root: "flex flex-col bg-surface-neutral",
    bar: [
      "flex min-w-0 flex-wrap items-center gap-2 border-b border-neutral-normal-default px-6 py-4",
      "[&:has(+[data-slot=page-header-tabs])]:border-b-0 [&:has(+[data-slot=page-header-tabs])]:pb-0",
    ],
    title: "flex min-w-0 items-center gap-1.5 typography-title-medium text-neutral-prominent-default",
    // Slash's icon box: the page's icon on a 24px tile.
    titleIcon: "flex size-6 shrink-0 items-center justify-center rounded-sm bg-neutral-prominent-hover text-neutral-prominent-default",
    titleText: "min-w-0 truncate",
    actions: "ml-auto flex shrink-0 items-center gap-2",
    // 16px sides: a tab's own 8px padding puts its label in line with the title.
    tabs: "border-b border-neutral-normal-default px-4",
  },
});

const s = pageHeaderStyles();

/** The header, at the top of a page card. Its rows go in order: Bar, then Tabs. */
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

/** Buttons at the end of the bar, the main one last. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={s.actions({ className })} {...props} />;
}

/** The row for the page's tabs: a Tabs.Root with its Tabs.List, and a rule under it. The tabs keep their underline. */
function Tabs({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <PageTabsContext.Provider value>
      <div data-slot="page-header-tabs" className={s.tabs({ className })} {...props} />
    </PageTabsContext.Provider>
  );
}

/** The top of a page card, as compound parts. */
export const PageHeader = { Root, Bar, Title, Actions, Tabs };
