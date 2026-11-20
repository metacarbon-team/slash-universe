// Page header: the top of the main panel. Where you are, how many things are
// here, the page's own actions, and a toolbar row under it for search and
// filters.
//
//   <PageHeader title="Members" count={24} actions={<Button variant="primary">Invite</Button>}>
//     <Input icon={<MagnifyingGlass />} placeholder="Search people" />
//   </PageHeader>

import { Fragment, type ReactNode } from "react";
import { cn } from "../lib/tv";

export type PageHeaderProps = {
  /** The page's name. Becomes the page's h1. */
  title: ReactNode;
  /** How many things the page lists. */
  count?: number;
  /** Where the page sits, before the title: links back up. */
  breadcrumbs?: ReactNode[];
  /** Badges after the title, like a status or a version. */
  meta?: ReactNode;
  /** The page's own actions, at the end. The primary one last. */
  actions?: ReactNode;
  /** A toolbar row under the title: search, filters, a segmented control. */
  children?: ReactNode;
  className?: string;
};

export function PageHeader({ title, count, breadcrumbs, meta, actions, children, className }: PageHeaderProps) {
  return (
    <header className={cn("flex shrink-0 flex-col gap-3 px-4 py-3", className)}>
      <div className="flex min-h-control-md min-w-0 items-center gap-2">
        {breadcrumbs?.length ? (
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-heading-18 text-tertiary">
            {breadcrumbs.map((crumb, i) => (
              <Fragment key={i}>
                <span className="truncate [&_a]:transition [&_a:hover]:text-primary">{crumb}</span>
                <span aria-hidden>/</span>
              </Fragment>
            ))}
          </nav>
        ) : null}
        <h1 className="truncate text-heading-18-semibold text-primary">{title}</h1>
        {count !== undefined ? <span className="text-label-14 text-tertiary tabular-nums">{count}</span> : null}
        {meta ? <div className="flex items-center gap-1.5">{meta}</div> : null}
        {actions ? <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {children ? <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  );
}
