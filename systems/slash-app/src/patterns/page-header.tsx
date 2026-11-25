"use client";

// PageHeader: the top of a Slash page, as its facelift pages draw it: an icon in a tile and the
// page's title on the left, actions on the right, a rule under it. A toolbar of filters can follow
// in a row of its own, and tabs can sit between them.
//
//   <PageHeader.Root>
//     <PageHeader.Title icon={Lightning}>Action center</PageHeader.Title>
//     <PageHeader.Actions>
//       <Button variant="solid-neutral">Export</Button>
//     </PageHeader.Actions>
//   </PageHeader.Root>
//   <PageHeader.Toolbar right={<Button variant="ghost-neutral">Clear</Button>}>…filters…</PageHeader.Toolbar>

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const pageHeaderStyles = tv({
  slots: {
    root: "flex flex-row flex-wrap items-center justify-between gap-2 px-page py-4",
    title: "flex min-w-0 items-center gap-1.5 text-neutral-normal-active",
    icon: "flex size-6 shrink-0 items-center justify-center rounded-sm bg-neutral-prominent-hover [&_svg]:size-icons-md [&_svg]:fill-icon-neutral-normal-active",
    heading: "min-w-0 truncate",
    actions: "flex flex-row items-center gap-2",
    toolbar: "flex flex-col gap-2 border-b border-neutral-normal-default px-page py-3 md:flex-row md:items-center md:justify-between",
    filters: "flex flex-wrap items-center gap-2",
    right: "flex items-center gap-2",
  },
  variants: {
    size: {
      small: { heading: "typography-body-medium" },
      medium: { heading: "typography-title-medium" },
      large: { title: "gap-3", heading: "typography-h3-semibold", icon: "size-7" },
    },
    bordered: { true: { root: "border-b border-neutral-normal-default" } },
  },
  defaultVariants: { size: "medium", bordered: true },
});

type PageHeaderVariants = VariantProps<typeof pageHeaderStyles>;
const PageHeaderContext = createContext<PageHeaderVariants>({});

export type PageHeaderRootProps = PageHeaderVariants & { className?: string; children: ReactNode };

function Root({ size, bordered, className, children }: PageHeaderRootProps) {
  return (
    <PageHeaderContext.Provider value={{ size }}>
      <header className={pageHeaderStyles({ bordered }).root({ className })}>{children}</header>
    </PageHeaderContext.Provider>
  );
}

/** The page's icon and title. The title is the page's h1. */
function Title({ icon: Icon, className, children }: { icon?: PhosphorIcon; className?: string; children: ReactNode }) {
  const { size } = useContext(PageHeaderContext);
  const s = pageHeaderStyles({ size });
  return (
    <div className={s.title({ className })}>
      {Icon ? (
        <span className={s.icon()}>
          <Icon aria-hidden weight="fill" />
        </span>
      ) : null}
      <h1 className={s.heading()}>{children}</h1>
    </div>
  );
}

/** The page's actions, the main one last. */
function Actions({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={pageHeaderStyles().actions({ className })}>{children}</div>;
}

/** A row under the header (or its tabs) for search and filters; `right` holds what goes at its end. */
function Toolbar({ right, className, children }: { right?: ReactNode; className?: string; children: ReactNode }) {
  const s = pageHeaderStyles();
  return (
    <div className={s.toolbar({ className })}>
      <div className={s.filters()}>{children}</div>
      {right ? <div className={s.right()}>{right}</div> : null}
    </div>
  );
}

/** The top of a Slash page, as compound parts. */
export const PageHeader = { Root, Title, Actions, Toolbar };
