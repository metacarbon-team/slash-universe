"use client";

// Menu: a list of actions or choices that opens from a button. The space
// switcher and the account box are menus too.
//
//   <Menu>
//     <MenuTrigger render={<Button iconEnd={<CaretDown />}>Sort</Button>} />
//     <MenuPopup>
//       <MenuItem icon={<PencilSimple />}>Rename</MenuItem>
//       <MenuSeparator />
//       <MenuItem destructive>Delete</MenuItem>
//     </MenuPopup>
//   </Menu>

import { Menu as Base } from "@base-ui/react/menu";
import { Check } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { floating, listIcon, listItem, listLabel, popupMotion } from "../lib/styles";
import { cn } from "../lib/tv";

export const Menu = Base.Root;
export const MenuTrigger = Base.Trigger;
export const MenuGroup = Base.Group;
export const MenuRadioGroup = Base.RadioGroup;

export type MenuPopupProps = {
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
};

export function MenuPopup({ children, side = "bottom", align = "start", sideOffset = 4, className }: MenuPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50 outline-none">
        <Base.Popup
          className={cn(floating, popupMotion, "flex max-h-(--available-height) min-w-(--anchor-width) flex-col overflow-y-auto p-1", className)}
        >
          {children}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

type ItemContent = {
  /** An icon before the label. */
  icon?: ReactNode;
  /** Quiet text at the end: a count, a version, a shortcut. */
  meta?: ReactNode;
  children: ReactNode;
};

function Content({ icon, meta, children }: ItemContent) {
  return (
    <>
      {icon ? <span className={listIcon}>{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {meta ? <span className="shrink-0 text-label-12 text-tertiary">{meta}</span> : null}
    </>
  );
}

export type MenuItemProps = Omit<Base.Item.Props, "children" | "className"> &
  ItemContent & {
    /** Deletes or revokes something. Red, and last in its menu. */
    destructive?: boolean;
    className?: string;
  };

export function MenuItem({ icon, meta, destructive, children, className, ...props }: MenuItemProps) {
  return (
    <Base.Item
      className={cn(listItem, destructive && "text-danger data-highlighted:bg-danger [&_span]:text-danger", className)}
      {...props}
    >
      <Content icon={icon} meta={meta}>
        {children}
      </Content>
    </Base.Item>
  );
}

export type MenuRadioItemProps = Omit<Base.RadioItem.Props, "children" | "className"> & ItemContent & { className?: string };

/** One choice in a MenuRadioGroup, with a check on the current one. Closes the menu when picked. */
export function MenuRadioItem({ icon, meta, children, className, closeOnClick = true, ...props }: MenuRadioItemProps) {
  return (
    <Base.RadioItem closeOnClick={closeOnClick} className={cn(listItem, className)} {...props}>
      <Content icon={icon} meta={meta}>
        {children}
      </Content>
      <span className="flex size-icon-md shrink-0 items-center justify-center">
        <Base.RadioItemIndicator className="flex text-primary">
          <Check className="size-icon-md" />
        </Base.RadioItemIndicator>
      </span>
    </Base.RadioItem>
  );
}

export type MenuCheckboxItemProps = Omit<Base.CheckboxItem.Props, "children" | "className"> & ItemContent & { className?: string };

/** An option that turns on and off, with a check while it's on, like a column to show. The menu stays open, so several can change. */
export function MenuCheckboxItem({ icon, meta, children, className, ...props }: MenuCheckboxItemProps) {
  return (
    <Base.CheckboxItem className={cn(listItem, className)} {...props}>
      <Content icon={icon} meta={meta}>
        {children}
      </Content>
      <span className="flex size-icon-md shrink-0 items-center justify-center">
        <Base.CheckboxItemIndicator className="flex text-primary">
          <Check className="size-icon-md" />
        </Base.CheckboxItemIndicator>
      </span>
    </Base.CheckboxItem>
  );
}

export function MenuGroupLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <Base.GroupLabel className={cn(listLabel, className)}>{children}</Base.GroupLabel>;
}

export function MenuSeparator({ className }: { className?: string }) {
  return <Base.Separator className={cn("-mx-1 my-1 border-t border-divider-secondary", className)} />;
}
