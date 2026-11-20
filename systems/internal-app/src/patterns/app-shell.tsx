"use client";

// App shell: the frame every Slash Universe screen sits in. A sidebar with the
// space switcher, the space's nav and the account box; a main panel beside it.
//
//   <AppShell
//     sidebar={
//       <Sidebar
//         header={<SpaceSwitcher spaces={spaces} value={space} onValueChange={go} />}
//         footer={<AccountBox name="Maya Chen" … />}
//       >
//         <NavSection>
//           <NavItem icon={<ListBullets />} count={18} active>All canvases</NavItem>
//         </NavSection>
//       </Sidebar>
//     }
//   >
//     <PageHeader title="All canvases" count={18} />
//     …
//   </AppShell>

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretUpDown } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { listIcon } from "../lib/styles";
import { cn } from "../lib/tv";
import { Avatar } from "../components/avatar";
import { Menu, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "../components/menu";

const triggerFocus = "outline-none focus-visible:outline-2 focus-visible:outline-focus";

// ---- Frame ----------------------------------------------------------------------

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

export type SidebarProps = {
  /** The top row: a SpaceSwitcher, and maybe a search button. */
  header?: ReactNode;
  /** NavSections. */
  children: ReactNode;
  /** The bottom row: an AccountBox. */
  footer?: ReactNode;
  /** Names the nav for screen readers. */
  label?: string;
  className?: string;
};

export function Sidebar({ header, children, footer, label = "Main", className }: SidebarProps) {
  return (
    <aside className={cn("flex w-sidebar shrink-0 flex-col gap-3 rounded-sm bg-primary p-2.5 material-small", className)}>
      {header ? <div className="flex items-center gap-1">{header}</div> : null}
      <nav aria-label={label} className="-mx-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1 [scrollbar-width:none]">
        {children}
      </nav>
      {footer ? <div className="shrink-0">{footer}</div> : null}
    </aside>
  );
}

// ---- Nav ------------------------------------------------------------------------

export function NavSection({ label, children, className }: { label?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      {label ? <p className="px-2 py-1.5 text-label-12-medium text-tertiary">{label}</p> : null}
      {children}
    </div>
  );
}

export type NavItemProps = useRender.ComponentProps<"a"> & {
  /** The icon before the label. */
  icon?: ReactNode;
  /** A count at the end, like how many canvases. */
  count?: number;
  /** The page this item opens is the one showing. */
  active?: boolean;
};

/** One link in the sidebar. An <a> by default; pass render={<Link href="…" />} for Next links. */
export function NavItem({ render, icon, count, active, className, children, ...props }: NavItemProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: cn(
          "flex h-control-sm items-center gap-2 rounded-sm px-2 text-label-14 text-secondary transition outline-none select-none hover:bg-tertiary hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current=page]:bg-muted aria-[current=page]:text-label-14-medium aria-[current=page]:text-primary",
          className,
        ),
        children: (
          <>
            {icon ? <span className={cn(listIcon, "text-inherit")}>{icon}</span> : null}
            <span className="min-w-0 flex-1 truncate">{children}</span>
            {count !== undefined ? <span className="shrink-0 text-label-12-medium text-tertiary tabular-nums">{count}</span> : null}
          </>
        ),
      },
      props,
    ),
  });
}

// ---- Space switcher ---------------------------------------------------------------

export type Space = {
  value: string;
  name: string;
  /** The space's icon, shown in a tile. */
  icon: ReactNode;
  /** Quiet text at the end, like a version or a page count. */
  meta?: ReactNode;
  /** Shown but can't be picked, like a space that isn't built yet or isn't yours. */
  disabled?: boolean;
};

export type SpaceSwitcherProps = {
  spaces: Space[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
};

export function SpaceSwitcher({ spaces, value, defaultValue, onValueChange, className }: SpaceSwitcherProps) {
  const [inner, setInner] = useState(defaultValue ?? spaces[0]?.value);
  const current = value ?? inner;
  const space = spaces.find((s) => s.value === current) ?? spaces[0];
  if (!space) return null;
  return (
    <Menu>
      <MenuTrigger
        className={cn(
          "flex h-control-md min-w-0 flex-1 items-center gap-2 rounded-sm px-1.5 text-label-14-semibold text-primary transition hover:bg-tertiary data-popup-open:bg-muted",
          triggerFocus,
          className,
        )}
      >
        <Avatar icon={space.icon} inverse shape="square" size="sm" />
        <span className="min-w-0 flex-1 truncate text-left">{space.name}</span>
        <CaretUpDown aria-hidden className="size-icon-sm shrink-0 text-tertiary" />
      </MenuTrigger>
      <MenuPopup className="w-popover">
        <MenuRadioGroup
          value={current}
          onValueChange={(v: string) => {
            setInner(v);
            onValueChange?.(v);
          }}
        >
          {spaces.map((s) => (
            <MenuRadioItem
              key={s.value}
              value={s.value}
              disabled={s.disabled}
              icon={<Avatar icon={s.icon} inverse={s.value === current} shape="square" size="sm" />}
              meta={s.meta}
            >
              {s.name}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  );
}

// ---- Account box ------------------------------------------------------------------

export type AccountBoxProps = {
  name: string;
  /** A line under the name in the menu, like an email and how they signed in. */
  detail?: ReactNode;
  /** A photo, if there is one. */
  src?: string;
  /** A short status on the box: whether Claude is connected. */
  status?: { label: string; on: boolean };
  /** Facts under the name in the menu, like role and areas. */
  summary?: ReactNode;
  /** MenuItems: Connect Claude, Members, Sign out. */
  children: ReactNode;
  className?: string;
};

export function AccountBox({ name, detail, src, status, summary, children, className }: AccountBoxProps) {
  return (
    <Menu>
      <MenuTrigger
        className={cn(
          "flex h-control-lg w-full items-center gap-2 rounded-sm border border-tertiary px-2.5 text-left transition hover:bg-tertiary data-popup-open:bg-muted",
          triggerFocus,
          className,
        )}
      >
        <Avatar name={name} src={src} size="sm" />
        <span className="min-w-0 flex-1 truncate text-label-14-medium text-primary">{name}</span>
        {status ? (
          <span className="flex shrink-0 items-center gap-1.5 text-label-12-medium text-secondary">
            <span aria-hidden className={cn("size-1.5 rounded-full", status.on ? "bg-success-solid" : "border border-primary")} />
            {status.label}
            <span className="sr-only">{status.on ? "connected" : "not connected"}</span>
          </span>
        ) : null}
        <CaretUpDown aria-hidden className="size-icon-sm shrink-0 text-tertiary" />
      </MenuTrigger>
      <MenuPopup side="top" className="w-popover">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <Avatar name={name} src={src} size="md" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-14-medium text-primary">{name}</span>
            {detail ? <span className="truncate text-label-12 text-tertiary">{detail}</span> : null}
          </div>
        </div>
        {summary ? <div className="px-2 pt-1 pb-1.5">{summary}</div> : null}
        <MenuSeparator />
        {children}
      </MenuPopup>
    </Menu>
  );
}
