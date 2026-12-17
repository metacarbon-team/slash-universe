"use client";

// Sidebar: Slash's nav, at the left of the app shell, on the subtle surface. The account switcher
// and the collapse button at the top; sections of items with icons, counts and the current page;
// a footer of items at the bottom. Collapsed, it's a column of icons, each naming itself in a
// tooltip. Inside an AppShell.Root, the shell holds whether it's collapsed.
//
//   <Sidebar.Root>
//     <Sidebar.Header>
//       <Sidebar.AccountSwitcher accounts={accounts} defaultValue="platinum" user={{ name: "Maya Chen", email: "maya@platinum.co" }} />
//       <Sidebar.CollapseButton />
//     </Sidebar.Header>
//     <Sidebar.Nav>
//       <Sidebar.Section>
//         <Sidebar.Item href="/" icon={House}>Home</Sidebar.Item>
//         <Sidebar.Item href="/action-center" icon={Tray} count={3} active>Action center</Sidebar.Item>
//         <Sidebar.Group icon={ArrowsLeftRight} label="Payables">
//           <Sidebar.Item href="/payments">Payments</Sidebar.Item>
//         </Sidebar.Group>
//       </Sidebar.Section>
//       <Sidebar.Section label="Add-ons">…</Sidebar.Section>
//     </Sidebar.Nav>
//     <Sidebar.Footer>
//       <Sidebar.Item href="/settings" icon={Sliders}>Entity settings</Sidebar.Item>
//     </Sidebar.Footer>
//   </Sidebar.Root>
//
// Items are links; pass render={<Link href="…" />} for a router's links.

import { Collapsible } from "@base-ui/react/collapsible";
import { Menu } from "@base-ui/react/menu";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretDown, CaretUpDown, CheckCircle, SidebarSimple, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useId, useState, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { ListScroll } from "../lib/list-scroll";
import { floating, focusRing, hoverMotion, listGroupLabel, listItem, listPopup, listSeparator, popupMotion } from "../lib/styles";
import { cn, tv } from "../lib/tv";
import { Counter } from "./counter";
import { buttonStyles } from "./button";
import { iconButtonStyles } from "./icon-button";
import { ScrollArea } from "./scroll-area";
import { Tooltip } from "./tooltip";

export const sidebarStyles = tv({
  slots: {
    root: "flex h-full shrink-0 flex-col overflow-hidden bg-surface-subtle pb-3 transition-[width] duration-200 ease-in-out motion-reduce:transition-none",
    header: "flex shrink-0 items-center justify-between gap-1 px-3 pt-5 pb-3",
    // Clipped both ways: its Scroll area scrolls, never the nav, so no scrollbar of its own shows.
    nav: "flex min-h-0 flex-1 flex-col overflow-hidden",
    section: "group/section flex flex-col px-3",
    // A rule between sections; a label before it when there's one. The first section has none.
    divider: "flex h-4 items-center px-2 group-first/section:hidden",
    labeledDivider: "flex h-8 items-center gap-2 px-2",
    rule: "h-px flex-1 bg-neutral-muted-default",
    sectionLabel: "shrink-0 typography-caption-medium text-neutral-subtle-default",
    items: "flex flex-col gap-1",
    item: [
      "flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-transparent px-2 text-left select-none",
      "typography-body-regular text-neutral-prominent-default",
      "hover:bg-interactive-neutral-normal-hover active:bg-interactive-neutral-normal-active",
      hoverMotion,
      focusRing,
    ],
    icon: "size-icons-md shrink-0",
    label: "min-w-0 flex-1 truncate",
    trailing: "ml-auto shrink-0",
    meta: "ml-auto shrink-0 typography-number-small text-neutral-normal-default",
    caret: "ml-auto size-icons-md shrink-0 text-neutral-normal-default transition-transform duration-200 ease-in-out motion-reduce:transition-none",
    groupItems: "flex flex-col gap-0.5 pt-0.5 pl-8",
    footer: "flex shrink-0 flex-col gap-1 px-3 pt-3",
    // The account switcher.
    switcher: [
      "flex max-w-52 min-w-0 cursor-pointer items-center gap-1.5 rounded-md p-1 text-left",
      "hover:bg-interactive-neutral-normal-hover data-popup-open:bg-interactive-neutral-normal-active",
      hoverMotion,
      focusRing,
    ],
    logo: "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-neutral-subtle-default bg-neutral-subtle-default typography-body-medium text-neutral-prominent-default shadow-sm",
    accountName: "min-w-0 flex-1 truncate typography-title-regular text-neutral-prominent-default",
    switcherCaret: "size-icons-md shrink-0 text-neutral-prominent-default",
    popup: [floating, popupMotion, listPopup, "min-w-64"],
    user: "flex flex-col px-2.5 py-2",
    userName: "typography-body-medium text-neutral-prominent-default",
    userEmail: "typography-caption-regular text-neutral-subtle-default",
    groupLabel: listGroupLabel,
    separator: listSeparator,
    account: listItem,
    accountLogo: "flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-neutral-normal-default bg-neutral-normal-default typography-caption-medium text-neutral-subtle-default",
    accountCheck: "ml-auto size-icons-md shrink-0 text-success-normal-default",
  },
  variants: {
    collapsed: {
      true: { root: "w-sidebar-collapsed-width", header: "justify-center" },
      false: { root: "w-sidebar-width" },
    },
    // The current page: Slash's light fill with a border.
    active: {
      true: { item: "border-neutral-subtle-active bg-neutral-subtle-default hover:bg-neutral-subtle-hover active:bg-neutral-normal-active" },
    },
  },
  defaultVariants: { collapsed: false },
});

// ---- Collapsed ------------------------------------------------------------------

type SidebarState = { collapsed: boolean; setCollapsed: (collapsed: boolean) => void };

/** Whether the sidebar is collapsed. AppShell.Root provides it, so the page moves with the sidebar. */
export const SidebarStateContext = createContext<SidebarState | null>(null);

const SidebarContext = createContext<SidebarState>({ collapsed: false, setCollapsed: () => {} });

export type SidebarRootProps = ComponentPropsWithoutRef<"aside"> & {
  /** Collapsed to icons, controlled. Inside an AppShell.Root, the shell's state wins. */
  collapsed?: boolean;
  /** Collapsed to icons at first, uncontrolled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
};

/** The sidebar: 280px wide, 57px collapsed, full height, on the subtle surface. */
function Root({ collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, className, children, ...props }: SidebarRootProps) {
  const shell = useContext(SidebarStateContext);
  const [own, setOwn] = useState(defaultCollapsed);
  const collapsed = shell ? shell.collapsed : (collapsedProp ?? own);
  const setCollapsed = (next: boolean) => {
    if (shell) shell.setCollapsed(next);
    setOwn(next);
    onCollapsedChange?.(next);
  };
  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <Tooltip.Provider delay={200}>
        <aside data-collapsed={collapsed || undefined} className={sidebarStyles({ collapsed }).root({ className })} {...props}>
          {children}
        </aside>
      </Tooltip.Provider>
    </SidebarContext.Provider>
  );
}

/** Collapsed, a label shows in a tooltip at the right of what it names. */
function CollapsedTooltip({ label, children }: { label: ReactNode; children: ReactElement }) {
  const { collapsed } = useContext(SidebarContext);
  if (!collapsed) return children;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger>{children}</Tooltip.Trigger>
      <Tooltip.Popup side="right">{label}</Tooltip.Popup>
    </Tooltip.Root>
  );
}

// ---- Header ---------------------------------------------------------------------

/** The top row: the account switcher, then the collapse button. */
function Header({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { collapsed } = useContext(SidebarContext);
  return <div className={sidebarStyles({ collapsed }).header({ className })} {...props} />;
}

/** Collapses the sidebar to icons, and expands it again. */
function CollapseButton({ className }: { className?: string }) {
  const { collapsed, setCollapsed } = useContext(SidebarContext);
  return (
    <button
      type="button"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      onClick={() => setCollapsed(!collapsed)}
      className={cn(buttonStyles({ variant: "ghost-neutral", size: "md" }), iconButtonStyles({ size: "md" }), className)}
    >
      <SidebarSimple aria-hidden className="size-icons-md shrink-0" />
    </button>
  );
}

export type SidebarAccount = {
  value: string;
  /** The entity's name, like Platinum Holdings. */
  name: string;
  /** Its logo. Its initials when there's none. */
  logo?: ReactNode;
};

export type SidebarAccountSwitcherProps = {
  /** The entities the person can switch between. */
  accounts: SidebarAccount[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Who's signed in, at the top of the menu. */
  user?: { name: string; email: string };
  className?: string;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

/** Slash's entity switcher: the current one's logo and name; a menu of the others. Hidden while collapsed. */
function AccountSwitcher({ accounts, value, defaultValue, onValueChange, user, className }: SidebarAccountSwitcherProps) {
  const { collapsed } = useContext(SidebarContext);
  const [own, setOwn] = useState(defaultValue ?? accounts[0]?.value);
  const currentValue = value ?? own;
  const current = accounts.find((a) => a.value === currentValue) ?? accounts[0];
  const s = sidebarStyles();
  if (collapsed || !current) return null;
  return (
    <Menu.Root>
      <Menu.Trigger className={s.switcher({ className })}>
        <span className={s.logo()}>{current.logo ?? initials(current.name)}</span>
        <span className={s.accountName()}>{current.name}</span>
        <CaretUpDown aria-hidden className={s.switcherCaret()} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
          <Menu.Popup className={s.popup()}>
            <ListScroll>
            {user ? (
              <>
                <div className={s.user()}>
                  <span className={s.userName()}>{user.name}</span>
                  <span className={s.userEmail()}>{user.email}</span>
                </div>
                <Menu.Separator className={s.separator()} />
              </>
            ) : null}
            <Menu.Group>
              <Menu.GroupLabel className={s.groupLabel()}>Entities</Menu.GroupLabel>
              <Menu.RadioGroup
                value={currentValue}
                onValueChange={(next: string) => {
                  setOwn(next);
                  onValueChange?.(next);
                }}
              >
                {accounts.map((account) => (
                  <Menu.RadioItem key={account.value} value={account.value} closeOnClick className={s.account()}>
                    <span className={s.accountLogo()}>{account.logo ?? initials(account.name)}</span>
                    <span className="min-w-0 flex-1 truncate">{account.name}</span>
                    <Menu.RadioItemIndicator className="ml-auto flex">
                      <CheckCircle aria-hidden weight="fill" className={s.accountCheck()} />
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Group>
            </ListScroll>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

// ---- Nav ------------------------------------------------------------------------

/** The sections, scrolling when they don't fit; an edge with more to scroll fades out. */
function Nav({ "aria-label": label = "Main", className, children, ...props }: ComponentPropsWithoutRef<"nav">) {
  return (
    <nav aria-label={label} className={sidebarStyles().nav({ className })} {...props}>
      {/* No scrollbar, as in Slash's sidebar: the fade says there's more. */}
      <ScrollArea fade scrollbar={false} className="flex-1" contentClassName="flex flex-col">
        {children}
      </ScrollArea>
    </nav>
  );
}

export type SidebarSectionProps = ComponentPropsWithoutRef<"div"> & {
  /** A short name before the rule, like Add-ons. Collapsed, only the rule shows. */
  label?: string;
};

/** A group of items, under a rule from the second section on, with a label if it has one. */
function Section({ label, className, children, ...props }: SidebarSectionProps) {
  const { collapsed } = useContext(SidebarContext);
  const labelId = useId();
  const s = sidebarStyles();
  return (
    <div role={label ? "group" : undefined} aria-labelledby={label ? labelId : undefined} className={s.section({ className })} {...props}>
      {label && !collapsed ? (
        <div className={s.labeledDivider()}>
          <span id={labelId} className={s.sectionLabel()}>
            {label}
          </span>
          <span aria-hidden className={s.rule()} />
        </div>
      ) : (
        <div aria-hidden className={s.divider()}>
          {label ? (
            <span id={labelId} className="sr-only">
              {label}
            </span>
          ) : null}
          <span className={s.rule()} />
        </div>
      )}
      <div className={s.items()}>{children}</div>
    </div>
  );
}

export type SidebarItemProps = useRender.ComponentProps<"a"> & {
  /** A Phosphor icon, by its component: `icon={Tray}`. Filled while the item is active. */
  icon?: PhosphorIcon;
  /** The page it opens is the one showing. */
  active?: boolean;
  /** How many things need attention there, as an accent counter. */
  count?: number;
  /** Quiet text at the end in the number style, like an account's balance. Wins over count. */
  meta?: ReactNode;
};

/** One link in the sidebar: an <a>, or pass render={<Link href="…" />}. */
function Item({ render, icon: Icon, active = false, count, meta, className, children, ...props }: SidebarItemProps) {
  const { collapsed } = useContext(SidebarContext);
  const s = sidebarStyles({ active });
  const trailing = meta ? (
    <span className={s.meta()}>{meta}</span>
  ) : count ? (
    <Counter color="accent" className={s.trailing()}>
      {count}
    </Counter>
  ) : null;
  const element = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "aria-current": active ? "page" : undefined,
        className: s.item({ className }),
        children: (
          <>
            {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
            {/* Collapsed, the label stays for screen readers and moves to a tooltip. */}
            <span className={collapsed ? "sr-only" : s.label()}>{children}</span>
            {collapsed ? null : trailing}
          </>
        ),
      },
      props,
    ),
  });
  return (
    <CollapsedTooltip
      label={
        <>
          {children}
          {count ? ` · ${count}` : null}
        </>
      }
    >
      {element}
    </CollapsedTooltip>
  );
}

export type SidebarGroupProps = {
  /** A Phosphor icon, by its component. */
  icon?: PhosphorIcon;
  /** The group's name, like Payables. */
  label: ReactNode;
  /** A page in the group is the one showing: open at first, and marked while closed or collapsed. */
  active?: boolean;
  /** Open at first. Defaults to active. */
  defaultOpen?: boolean;
  /** Sidebar.Items without icons. */
  children: ReactNode;
  className?: string;
};

/** Items under a parent that opens and closes them, like Payables. Collapsed, a click expands the sidebar to it. */
function Group({ icon: Icon, label, active = false, defaultOpen, children, className }: SidebarGroupProps) {
  const { collapsed, setCollapsed } = useContext(SidebarContext);
  const [open, setOpen] = useState(defaultOpen ?? active);
  const s = sidebarStyles({ active: active && (!open || collapsed) });
  return (
    <Collapsible.Root
      open={open && !collapsed}
      onOpenChange={(next) => {
        if (collapsed) {
          setCollapsed(false);
          setOpen(true);
        } else setOpen(next);
      }}
      className={className}
    >
      <CollapsedTooltip label={label}>
        <Collapsible.Trigger className={cn(s.item(), "group/trigger")}>
          {Icon ? <Icon aria-hidden className={s.icon()} /> : null}
          <span className={collapsed ? "sr-only" : s.label()}>{label}</span>
          {collapsed ? null : <CaretDown aria-hidden className={cn(s.caret(), "group-data-panel-open/trigger:rotate-180")} />}
        </Collapsible.Trigger>
      </CollapsedTooltip>
      <Collapsible.Panel className={s.groupItems()}>{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}

/** Items at the bottom, under the nav, like settings. */
function Footer({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={sidebarStyles().footer({ className })} {...props} />;
}

/** Slash's sidebar, as compound parts. */
export const Sidebar = { Root, Header, AccountSwitcher, CollapseButton, Nav, Section, Item, Group, Footer };
