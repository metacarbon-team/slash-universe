// App shell: the frame every Slash Universe screen sits in. A space's Sidebar (see sidebar.tsx)
// and the main panel beside it.
//
//   <AppShell sidebar={<Sidebar header={…} footer={…}>…</Sidebar>}>
//     <PageHeader title="All canvases" count={18} />
//     …
//   </AppShell>

import type { ReactNode } from "react";
import { cn } from "../lib/tv";

export type AppShellProps = {
  /** A <Sidebar>. */
  sidebar: ReactNode;
  /** The page: a PageHeader, then its content. */
  children: ReactNode;
  className?: string;
};

export function AppShell({ sidebar, children, className }: AppShellProps) {
  return (
    <div className={cn("flex h-dvh gap-1.5 bg-secondary p-1.5 text-primary", className)}>
      {sidebar}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-sm bg-primary material-small">{children}</main>
    </div>
  );
}
