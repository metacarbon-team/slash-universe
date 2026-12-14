"use client";

// Menu: Slash's menu. A list of actions or choices that opens from a button, like a row's more
// actions or a table's columns. Items take an icon and a shortcut; a destructive item is red.
// Checkbox items turn on and off and keep the menu open; radio items pick one and close it.
//
//   <Menu.Root>
//     <Menu.Trigger>
//       <IconButton icon={DotsThree} label="More actions" />
//     </Menu.Trigger>
//     <Menu.Popup align="end">
//       <Menu.Item icon={PencilSimple} shortcut="E">Rename</Menu.Item>
//       <Menu.Submenu>
//         <Menu.SubmenuTrigger icon={ArrowsLeftRight}>Move to</Menu.SubmenuTrigger>
//         <Menu.Popup>…</Menu.Popup>
//       </Menu.Submenu>
//       <Menu.Separator />
//       <Menu.Item icon={Trash} destructive>Delete</Menu.Item>
//     </Menu.Popup>
//   </Menu.Root>

import { Menu as Base } from "@base-ui/react/menu";
import { CaretRight, Check, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { floating, listGroupLabel, listIndicator, listItem, listPopup, listSeparator, popupMotion } from "../lib/styles";
import { tv } from "../lib/tv";

export const menuStyles = tv({
  slots: {
    positioner: "z-50 outline-none",
    // At least as wide as the trigger, and never narrower than 160px.
    popup: [floating, popupMotion, listPopup, "min-w-[max(var(--anchor-width),10rem)]"],
    item: [listItem, "group/menu-item"],
    icon: "flex shrink-0 text-neutral-normal-default [&_svg]:size-icons-md",
    label: "min-w-0 flex-1 truncate",
    shortcut: "ml-auto shrink-0 pl-4 typography-caption-regular text-neutral-subtle-default",
    caret: "ml-auto flex shrink-0 text-neutral-subtle-default [&_svg]:size-icons-sm",
    // Checkbox's box, drawn from the item's state: off, or gold with a check.
    box: [
      "flex size-3.5 shrink-0 items-center justify-center rounded-xs border shadow-sm",
      "border-neutral-normal-default bg-neutral-normal-default",
      "group-data-checked/menu-item:border-accent-bolder-default group-data-checked/menu-item:bg-accent-bold-default",
    ],
    boxCheck: "flex text-accent-bold-default dark:text-neutral-prominent-active [&_svg]:size-icons-xs",
    check: listIndicator,
    groupLabel: listGroupLabel,
    separator: listSeparator,
  },
  variants: {
    // Deletes or revokes: red, with a red wash when highlighted.
    destructive: {
      true: { item: "text-danger-normal-default data-highlighted:bg-danger-subtle-hover", icon: "text-danger-normal-default" },
    },
    // A submenu's trigger keeps the wash while its submenu is open.
    submenu: { true: { item: "data-popup-open:bg-interactive-neutral-normal-hover" } },
  },
  defaultVariants: { destructive: false, submenu: false },
});

// A popup inside Menu.Submenu opens beside its trigger, its first item level with it.
const SubmenuContext = createContext(false);

export type MenuRootProps = ComponentProps<typeof Base.Root>;

/** Holds the menu's state: open, defaultOpen and onOpenChange. */
function Root(props: MenuRootProps) {
  return <Base.Root {...props} />;
}

export type MenuTriggerProps = Omit<ComponentProps<typeof Base.Trigger>, "render" | "children" | "className"> & {
  /** The control that opens it, like a Button or an IconButton. */
  children: ReactElement;
};

/** Opens the menu. Pass the control as its child: `<Menu.Trigger><Button>Actions</Button></Menu.Trigger>`. */
function Trigger({ children, ...props }: MenuTriggerProps) {
  return <Base.Trigger render={children} {...props} />;
}

export type MenuPopupProps = {
  children: ReactNode;
  /** Which side of the trigger it opens on. Under it by default; beside it in a submenu. */
  side?: "top" | "bottom" | "left" | "right";
  /** Where it lines up along that side: the trigger's start by default. */
  align?: "start" | "center" | "end";
  /** The gap from the trigger, in px. */
  sideOffset?: number;
  className?: string;
};

/** The list: in a portal, under the trigger. Inside Menu.Submenu, beside its trigger. */
function Popup({ children, side, align = "start", sideOffset, className }: MenuPopupProps) {
  const submenu = useContext(SubmenuContext);
  const s = menuStyles();
  return (
    <Base.Portal>
      <Base.Positioner
        side={side}
        align={align}
        // 4px past the trigger: under it, a small gap; in a submenu, past the parent's padding, so the two
        // borders overlap. A submenu also moves up by its padding and border, so its first item lines up
        // with the trigger.
        sideOffset={sideOffset ?? 4}
        alignOffset={submenu ? -5 : 0}
        className={s.positioner()}
      >
        <Base.Popup className={s.popup({ className })}>{children}</Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

type ItemContent = {
  /** A Phosphor icon before the label, by its component: `icon={PencilSimple}`. */
  icon?: PhosphorIcon;
  /** The keys that do the same, at the end, like "⌘E". */
  shortcut?: string;
  children: ReactNode;
};

function Content({ icon: Icon, shortcut, destructive, children }: ItemContent & { destructive?: boolean }) {
  const s = menuStyles({ destructive });
  return (
    <>
      {Icon ? (
        <span className={s.icon()}>
          <Icon aria-hidden />
        </span>
      ) : null}
      <span className={s.label()}>{children}</span>
      {shortcut ? <kbd className={s.shortcut()}>{shortcut}</kbd> : null}
    </>
  );
}

export type MenuItemProps = Omit<ComponentProps<typeof Base.Item>, "children" | "className"> &
  ItemContent & {
    /** Deletes or revokes something. Red, and last in its menu, after a separator. */
    destructive?: boolean;
    className?: string;
  };

/** An action. Closes the menu when picked. */
function Item({ icon, shortcut, destructive = false, className, children, ...props }: MenuItemProps) {
  return (
    <Base.Item className={menuStyles({ destructive }).item({ className })} {...props}>
      <Content icon={icon} shortcut={shortcut} destructive={destructive}>
        {children}
      </Content>
    </Base.Item>
  );
}

export type MenuLinkItemProps = Omit<ComponentProps<typeof Base.LinkItem>, "children" | "className"> & ItemContent & { className?: string };

/** An item that goes somewhere: a link, with `href`. */
function LinkItem({ icon, shortcut, className, children, ...props }: MenuLinkItemProps) {
  return (
    <Base.LinkItem className={menuStyles().item({ className })} {...props}>
      <Content icon={icon} shortcut={shortcut}>
        {children}
      </Content>
    </Base.LinkItem>
  );
}

export type MenuCheckboxItemProps = Omit<ComponentProps<typeof Base.CheckboxItem>, "children" | "className"> & ItemContent & { className?: string };

/** An option that turns on and off, like a column to show, with a box before it. The menu stays open, so several can change. */
function CheckboxItem({ icon, shortcut, className, children, closeOnClick = false, ...props }: MenuCheckboxItemProps) {
  const s = menuStyles();
  return (
    <Base.CheckboxItem closeOnClick={closeOnClick} className={s.item({ className })} {...props}>
      <span className={s.box()}>
        <Base.CheckboxItemIndicator className={s.boxCheck()}>
          <Check aria-hidden weight="bold" />
        </Base.CheckboxItemIndicator>
      </span>
      <Content icon={icon} shortcut={shortcut}>
        {children}
      </Content>
    </Base.CheckboxItem>
  );
}

export type MenuRadioGroupProps = Omit<ComponentProps<typeof Base.RadioGroup>, "className"> & { className?: string };

/** Radio items that pick one value: value, defaultValue and onValueChange. */
function RadioGroup({ className, ...props }: MenuRadioGroupProps) {
  return <Base.RadioGroup className={className} {...props} />;
}

export type MenuRadioItemProps = Omit<ComponentProps<typeof Base.RadioItem>, "children" | "className"> & ItemContent & { className?: string };

/** One choice in a Menu.RadioGroup, with a gold check at the end on the picked one. Closes the menu when picked. */
function RadioItem({ icon, shortcut, className, children, closeOnClick = true, ...props }: MenuRadioItemProps) {
  const s = menuStyles();
  return (
    <Base.RadioItem closeOnClick={closeOnClick} className={s.item({ className })} {...props}>
      <Content icon={icon} shortcut={shortcut}>
        {children}
      </Content>
      <span className={s.check()}>
        <Base.RadioItemIndicator className="flex">
          <Check aria-hidden />
        </Base.RadioItemIndicator>
      </span>
    </Base.RadioItem>
  );
}

/** Related items, under a Menu.GroupLabel. */
function Group({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.Group className={className}>{children}</Base.Group>;
}

/** A group's name, small and quiet. It names the group for screen readers too. */
function GroupLabel({ className, children }: { className?: string; children: ReactNode }) {
  return <Base.GroupLabel className={menuStyles().groupLabel({ className })}>{children}</Base.GroupLabel>;
}

/** A line between groups. */
function Separator({ className }: { className?: string }) {
  return <Base.Separator className={menuStyles().separator({ className })} />;
}

export type MenuSubmenuProps = ComponentProps<typeof Base.SubmenuRoot>;

/** A menu inside the menu: holds a Menu.SubmenuTrigger and its own Menu.Popup. */
function Submenu({ children, ...props }: MenuSubmenuProps) {
  return (
    <Base.SubmenuRoot {...props}>
      <SubmenuContext.Provider value>{children}</SubmenuContext.Provider>
    </Base.SubmenuRoot>
  );
}

export type MenuSubmenuTriggerProps = Omit<ComponentProps<typeof Base.SubmenuTrigger>, "children" | "className"> &
  Omit<ItemContent, "shortcut"> & { className?: string };

/** The item that opens a submenu, with a caret at the end. Hover, click, or the right arrow opens it. */
function SubmenuTrigger({ icon, className, children, ...props }: MenuSubmenuTriggerProps) {
  const s = menuStyles({ submenu: true });
  return (
    <Base.SubmenuTrigger className={s.item({ className })} {...props}>
      <Content icon={icon}>{children}</Content>
      <span className={s.caret()}>
        <CaretRight aria-hidden />
      </span>
    </Base.SubmenuTrigger>
  );
}

/** The menu, as compound parts. */
export const Menu = { Root, Trigger, Popup, Item, LinkItem, CheckboxItem, RadioGroup, RadioItem, Group, GroupLabel, Separator, Submenu, SubmenuTrigger };
