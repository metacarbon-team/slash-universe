"use client";

// SidebarShell: Slash's app frame, from its SidebarShellV2. The sidebar on the left (280px, or 57px
// collapsed to icons) on Slash's dotted gradient, with the org header, sections of nav items and the
// bottom items; the page in the main area beside it.
//
//   <SidebarShell.Root>
//     <SidebarShell.Sidebar>
//       <SidebarShell.Header>…org switcher…</SidebarShell.Header>
//       <SidebarShell.Section>
//         <SidebarShell.Item icon={House} href="/home">Home</SidebarShell.Item>
//         <SidebarShell.Item icon={Lightning} href="/action-center" active count={3}>Action center</SidebarShell.Item>
//       </SidebarShell.Section>
//       <SidebarShell.Section divider="labeled" label="Payments">…</SidebarShell.Section>
//       <SidebarShell.Footer>…</SidebarShell.Footer>
//     </SidebarShell.Sidebar>
//     <SidebarShell.Main>…the page…</SidebarShell.Main>
//   </SidebarShell.Root>

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn, tv } from "../lib/tv";

export const sidebarShellStyles = tv({
  slots: {
    root: "flex h-screen w-full overflow-hidden bg-surface-neutral",
    sidebar: "flex h-full shrink-0 flex-col overflow-hidden bg-surface-neutral bg-gradient-dots-subtle-left pb-3 transition-[width] duration-200 ease-in-out",
    header: "flex shrink-0 items-center gap-2 px-3 pt-3 pb-2",
    nav: "flex min-h-0 flex-1 flex-col justify-between overflow-y-auto [scrollbar-width:none]",
    section: "flex flex-col px-3",
    divider: "flex items-center gap-2 px-2",
    sectionLabel: "truncate typography-uppercase-small text-neutral-subtle-default",
    items: "flex flex-col gap-1",
    item: [
      "flex h-9 w-full flex-row items-center gap-2 rounded-md border border-transparent pl-2",
      "bg-interactive-neutral-normal-default text-neutral-prominent-default hover:bg-interactive-neutral-normal-hover active:bg-interactive-neutral-normal-active",
      "transition-colors duration-100 ease-out hover:transition-none",
      "aria-[current=page]:border-neutral-subtle-active aria-[current=page]:bg-neutral-subtle-default aria-[current=page]:hover:bg-neutral-subtle-hover aria-[current=page]:active:bg-neutral-normal-active",
      focusRing,
    ],
    itemIcon: "flex shrink-0 [&_svg]:size-icons-md",
    itemLabel: "min-w-0 flex-1 truncate typography-body-regular",
    itemCount: "mr-2 shrink-0 typography-number-small text-neutral-subtle-default",
    footer: "flex flex-col px-3",
    main: "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto",
  },
  variants: {
    collapsed: {
      true: { sidebar: "w-sidebar-collapsed-width", itemLabel: "sr-only", itemCount: "hidden", sectionLabel: "sr-only", item: "justify-center pl-0" },
      false: { sidebar: "w-sidebar-width" },
    },
    divider: {
      none: { divider: "hidden" },
      compact: { divider: "h-4" },
      labeled: { divider: "h-8" },
    },
  },
  defaultVariants: { collapsed: false, divider: "none" },
});

const ShellContext = createContext<{ collapsed: boolean }>({ collapsed: false });

export type SidebarShellRootProps = {
  /** Collapse the sidebar to its icons, 57px wide. Labels stay for screen readers. */
  collapsed?: boolean;
  className?: string;
  children: ReactNode;
};

function Root({ collapsed = false, className, children }: SidebarShellRootProps) {
  return (
    <ShellContext.Provider value={{ collapsed }}>
      <div className={sidebarShellStyles().root({ className })}>{children}</div>
    </ShellContext.Provider>
  );
}

/** The sidebar: Header, then the sections, then Footer at the bottom. */
function Sidebar({ label = "Main", className, children }: { label?: string; className?: string; children: ReactNode }) {
  const { collapsed } = useContext(ShellContext);
  const s = sidebarShellStyles({ collapsed });
  return (
    <aside className={s.sidebar({ className })}>
      <nav aria-label={label} className={s.nav()}>
        {children}
      </nav>
    </aside>
  );
}

/** The top of the sidebar: the org or account switcher, and a collapse button. */
function Header({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={sidebarShellStyles().header({ className })}>{children}</div>;
}

export type SidebarShellSectionProps = {
  /** The gap above the section: none, a small one, or one with the label. */
  divider?: "none" | "compact" | "labeled";
  /** The section's name, for a labeled divider. Uppercase, like Slash's. */
  label?: string;
  className?: string;
  children: ReactNode;
};

function Section({ divider = "none", label, className, children }: SidebarShellSectionProps) {
  const { collapsed } = useContext(ShellContext);
  const s = sidebarShellStyles({ collapsed, divider });
  return (
    <div className={s.section({ className })}>
      {divider !== "none" ? <div className={s.divider()}>{divider === "labeled" && label ? <span className={s.sectionLabel()}>{label}</span> : null}</div> : null}
      <div className={s.items()}>{children}</div>
    </div>
  );
}

export type SidebarShellItemProps = useRender.ComponentProps<"a"> & {
  /** A Phosphor icon, by its component: `icon={House}`. */
  icon: PhosphorIcon;
  /** The page this item is: shows it as current. */
  active?: boolean;
  /** A count after the label, like requests waiting. Hidden when collapsed. */
  count?: ReactNode;
};

/** A nav item. A link by default; render={<Link href="…" />} for a router's link, or a button. */
function Item({ icon: Icon, active, count, render, className, children, ...props }: SidebarShellItemProps) {
  const { collapsed } = useContext(ShellContext);
  const s = sidebarShellStyles({ collapsed });
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        title: collapsed && typeof children === "string" ? children : undefined,
        className: cn(s.item(), className),
        children: (
          <>
            <span className={s.itemIcon()}>
              <Icon aria-hidden weight={active ? "fill" : "regular"} />
            </span>
            <span className={s.itemLabel()}>{children}</span>
            {count !== undefined ? <span className={s.itemCount()}>{count}</span> : null}
          </>
        ),
      },
      props,
    ),
  });
}

/** The bottom of the sidebar: settings, help, the account. */
function Footer({ className, children }: { className?: string; children: ReactNode }) {
  const s = sidebarShellStyles();
  return (
    <div className={s.footer({ className })}>
      <div className={s.items()}>{children}</div>
    </div>
  );
}

/** The page beside the sidebar. It scrolls on its own. */
function Main({ className, children }: { className?: string; children: ReactNode }) {
  return <main className={sidebarShellStyles().main({ className })}>{children}</main>;
}

/** Slash's app frame, as compound parts. */
export const SidebarShell = { Root, Sidebar, Header, Section, Item, Footer, Main };
