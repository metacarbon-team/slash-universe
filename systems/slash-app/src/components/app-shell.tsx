"use client";

// App shell: the frame every Slash screen sits in. The subtle surface, the Sidebar fixed at the
// left, and the page beside it in a card with an 8px gutter. The shell holds whether the sidebar
// is collapsed, so the page moves with it.
//
//   <AppShell.Root sidebar={<Sidebar.Root>…</Sidebar.Root>}>
//     <AppShell.Page>
//       <PageHeader.Root>…</PageHeader.Root>
//       <Table.Root aria-label="Requests">…</Table.Root>
//     </AppShell.Page>
//   </AppShell.Root>
//
// A page that scrolls inside itself, like a list beside a detail pane, takes scroll="inside".

import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { SidebarStateContext } from "./sidebar";

export const appShellStyles = tv({
  slots: {
    root: "min-h-dvh bg-surface-subtle",
    sidebar: "fixed inset-y-0 left-0 z-10 flex",
    // Offset by the sidebar's width, with the gutter on the top and right; the page card adds the bottom.
    content: "min-w-0 pt-2 pr-2 transition-[margin] duration-200 ease-in-out motion-reduce:transition-none",
    page: "mb-2 flex flex-col overflow-clip rounded-lg border border-neutral-normal-default bg-surface-neutral",
  },
  variants: {
    collapsed: {
      true: { content: "ml-sidebar-collapsed-width" },
      false: { content: "ml-sidebar-width" },
    },
    scroll: {
      // The card is at least as tall as the window, less the gutters; the window scrolls.
      page: { page: "min-h-[calc(100dvh-1rem)]" },
      // The card is the window's height; what's in it scrolls on its own.
      inside: { page: "h-[calc(100dvh-1rem)]" },
    },
  },
  defaultVariants: { collapsed: false, scroll: "page" },
});

export type AppShellRootProps = {
  /** A Sidebar.Root. */
  sidebar: ReactNode;
  /** Whether the sidebar is collapsed to icons, controlled. */
  collapsed?: boolean;
  /** Collapsed at first, uncontrolled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The page: an AppShell.Page. */
  children: ReactNode;
  className?: string;
};

function Root({ sidebar, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, className, children }: AppShellRootProps) {
  const [own, setOwn] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? own;
  const setCollapsed = (next: boolean) => {
    setOwn(next);
    onCollapsedChange?.(next);
  };
  const s = appShellStyles({ collapsed });
  return (
    <SidebarStateContext.Provider value={{ collapsed, setCollapsed }}>
      <div className={s.root({ className })}>
        <div className={s.sidebar()}>{sidebar}</div>
        <main className={s.content()}>{children}</main>
      </div>
    </SidebarStateContext.Provider>
  );
}

export type AppShellPageProps = ComponentPropsWithoutRef<"div"> & Pick<VariantProps<typeof appShellStyles>, "scroll">;

/** The page card: the surface, a border and 10px corners, at least the window's height. */
function Page({ scroll, className, ...props }: AppShellPageProps) {
  return <div className={appShellStyles({ scroll }).page({ className })} {...props} />;
}

/** The frame of a Slash screen, as compound parts. */
export const AppShell = { Root, Page };
