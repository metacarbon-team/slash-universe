"use client";

// List item: one row of a list, like a transaction, a card, a person or a chat. A picture before it,
// a title over a description, and what's at its end: a value over its own description, badges,
// actions or a caret. Static, or one click target with onClick or href: a button stretched over the
// whole row, so actions at its end still work on their own. On its own or in a List.
//
//   <ListItem.Root onClick={() => open(tx.id)}>
//     <ListItem.Leading><Avatar name="Figma" src={logo} /></ListItem.Leading>
//     <ListItem.Content>
//       <ListItem.Title>Figma</ListItem.Title>
//       <ListItem.Description>Card spend</ListItem.Description>
//     </ListItem.Content>
//     <ListItem.Trailing>
//       <ListItem.Value>$14,250.00</ListItem.Value>
//       <ListItem.Description>Operations · 4821</ListItem.Description>
//     </ListItem.Trailing>
//   </ListItem.Root>
//
//   <ListItem.Root size="sm">
//     <ListItem.Leading icon={Bank} />
//     <ListItem.Content><ListItem.Title>Operating account</ListItem.Title></ListItem.Content>
//     <ListItem.Actions><IconButton icon={DotsThree} label="More" /></ListItem.Actions>
//   </ListItem.Root>

import { CaretRight, Warning, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useId, type ComponentPropsWithoutRef, type MouseEventHandler, type ReactNode } from "react";
import { renderPicture, type PictureEntityIcon, type PictureProps } from "../lib/picture";
import { EntityIcon, type EntityIconProps } from "./entity-icon";
import { focusRing } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";

// A control in the row sits over the stretched button, so it takes its own clicks.
const raised = "[&_:is(a,button,input,label,[role=checkbox],[role=switch])]:relative [&_:is(a,button,input,label,[role=checkbox],[role=switch])]:z-10";

// The row's fill shows on its stretched button's or link's hover and press, not on a raised control's.
// Written out in full, so Tailwind sees them.
const insetHover = [
  "has-[>[data-slot=list-item-hit]:enabled:hover]:bg-interactive-neutral-normal-hover has-[>[data-slot=list-item-hit]:enabled:hover]:transition-none",
  "has-[>a[data-slot=list-item-hit]:hover]:bg-interactive-neutral-normal-hover has-[>a[data-slot=list-item-hit]:hover]:transition-none",
  "has-[>[data-slot=list-item-hit]:enabled:active]:bg-interactive-neutral-prominent-hover",
  "has-[>a[data-slot=list-item-hit]:active]:bg-interactive-neutral-prominent-hover",
];
const flushHover = [
  "has-[>[data-slot=list-item-hit]:enabled:hover]:bg-surface-subtle has-[>[data-slot=list-item-hit]:enabled:hover]:transition-none",
  "has-[>a[data-slot=list-item-hit]:hover]:bg-surface-subtle has-[>a[data-slot=list-item-hit]:hover]:transition-none",
  "has-[>[data-slot=list-item-hit]:enabled:active]:bg-interactive-neutral-prominent-hover",
  "has-[>a[data-slot=list-item-hit]:active]:bg-interactive-neutral-prominent-hover",
];

// The dividers that touch a hovered or selected row's fill fade out: the row's own, under it, and the
// one above it, on the row before. Written out in full, so Tailwind sees them.
const dividerFade = [
  "after:transition-opacity after:duration-100 after:ease-out",
  "has-[>[data-slot=list-item-hit]:enabled:hover]:after:opacity-0 has-[>a[data-slot=list-item-hit]:hover]:after:opacity-0 data-selected:after:opacity-0",
  "has-[+[data-slot=list-item]>[data-slot=list-item-hit]:enabled:hover]:after:opacity-0",
  "has-[+[data-slot=list-item]>a[data-slot=list-item-hit]:hover]:after:opacity-0",
  "has-[+[data-slot=list-item][data-selected]]:after:opacity-0",
];

export const listItemStyles = tv({
  slots: {
    root: [
      "relative flex w-auto min-w-0 items-center text-left",
      "transition-colors duration-100 ease-out",
      "data-disabled:opacity-50",
      // A divider, when the list has them: in line with the text, none under the last.
      "after:pointer-events-none after:absolute after:bottom-0 after:border-b after:border-neutral-subtle-default last:after:hidden",
      dividerFade,
    ],
    // The click target: a button or a link over the whole row, named by the row's text.
    // The focus ring sits inside the row, so a scrolling parent, like a dialog's side column or a
    // Scroll area, never clips it.
    hit: ["absolute inset-0 z-0 cursor-pointer rounded-[inherit] disabled:cursor-not-allowed", focusRing, "focus-visible:-outline-offset-2"],
    // A slot as wide as the size's avatar, the picture centered in it, so titles line up whatever is before them.
    leading: [
      "flex shrink-0 items-center justify-center text-neutral-normal-default",
      // A checkbox on its own, for picking rows: as wide as the box, 8px before the picture or text.
      "has-[>[role=checkbox]]:min-w-0 has-[>[role=checkbox]]:-me-1",
      raised,
    ],
    leadingIcon: "shrink-0",
    content: "flex min-w-0 flex-1 flex-col",
    title: "min-w-0 truncate",
    // A title with flags: the text cut with an ellipsis, the flags after it, never cut.
    titleRow: "flex min-w-0 items-center gap-1.5",
    flags: "flex shrink-0 items-center gap-0.5",
    flag: ["relative z-10 inline-flex shrink-0 cursor-default items-center justify-center rounded-xs", focusRing],
    flagIcon: "shrink-0",
    description: "min-w-0 truncate typography-caption-regular text-neutral-normal-default",
    // A second line with a picture: the picture, then the text cut with an ellipsis.
    descriptionRow: "flex min-w-0 items-center gap-1 typography-caption-regular text-neutral-normal-default",
    descriptionIcon: "size-icons-xs shrink-0",
    trailing: ["flex shrink-0 flex-col items-end text-right", raised],
    value: "whitespace-nowrap tabular-nums",
    actions: "relative z-10 flex shrink-0 items-center gap-1",
    caret: "size-icons-md shrink-0 text-neutral-subtle-default",
  },
  variants: {
    size: {
      sm: {
        root: "min-h-10 gap-2 py-1.5",
        leading: "min-w-5",
        leadingIcon: "size-icons-md",
        flagIcon: "size-icons-md",
        title: "typography-body-regular",
        value: "typography-body-regular",
      },
      md: {
        root: "min-h-14 gap-3 py-2",
        leading: "min-w-8",
        leadingIcon: "size-icons-lg",
        flagIcon: "size-icons-md",
        content: "gap-0.5",
        title: "typography-body-regular",
        trailing: "gap-0.5",
        value: "typography-body-regular",
      },
      lg: {
        root: "min-h-16 gap-3 py-3",
        leading: "min-w-10",
        leadingIcon: "size-icons-xl",
        flagIcon: "size-icons-lg",
        content: "gap-0.5",
        title: "typography-title-medium",
        description: "typography-body-regular",
        descriptionRow: "typography-body-regular",
        descriptionIcon: "size-icons-md",
        trailing: "gap-0.5",
        value: "typography-title-medium",
      },
    },
    // Inset: the text lines up with what's around the row; its fill reaches 8px past it, rounded.
    // Flush: the fill runs edge to edge, square, the text 24px in, like a table's rows in a panel.
    variant: {
      inset: { root: "-mx-2 rounded-md px-2 after:inset-x-2" },
      // The container's padding, --inset-x, or 24px outside one, so the text lines up with the header.
      flush: { root: "px-[var(--inset-x,1.5rem)] after:inset-x-0" },
    },
    interactive: { true: {} },
    // The open or picked row, in the fill filled tabs give their current tab: a 10% wash, darker than
    // hover's, that shows on any surface, a dialog's frame included.
    selected: { true: { root: "bg-interactive-neutral-prominent-hover" } },
    dividers: { true: {}, false: { root: "after:hidden" } },
  },
  compoundVariants: [
    {
      interactive: true,
      variant: "inset",
      selected: false,
      class: { root: insetHover },
    },
    { interactive: true, variant: "flush", selected: false, class: { root: flushHover } },  ],
  defaultVariants: { size: "md", variant: "inset", interactive: false, selected: false, dividers: false },
});

type ListItemVariants = VariantProps<typeof listItemStyles>;
export type ListItemSize = NonNullable<ListItemVariants["size"]>;
export type ListItemVariant = NonNullable<ListItemVariants["variant"]>;

/** What a List gives its items: their size, their edge and dividers, and that they're list items. */
export const ListContext = createContext<{ size?: ListItemSize; variant?: ListItemVariant; dividers?: boolean } | null>(null);

const ItemContext = createContext<{ size: ListItemSize; contentId: string; trailingId: string; color?: ListItemTone }>({ size: "md", contentId: "", trailingId: "" });

export type ListItemRootProps = Omit<ComponentPropsWithoutRef<"div">, "onClick"> & {
  /** sm, 40px for one line; md, 56px for two, the default; lg, 64px for what people pick from, like accounts. A List's size by default. */
  size?: ListItemSize;
  /** Inset, the default, or flush. A List's by default. */
  variant?: ListItemVariant;
  /** Makes the whole row one button. */
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** Makes the whole row one link. */
  href?: string;
  /** The row that's open or picked, in a neutral fill. */
  isSelected?: boolean;
  /** Can't be clicked; drawn at half strength. */
  disabled?: boolean;
  /** The whole row's text, for a status that's about all of it: muted for pending, danger for declined or failed. Title, Value and Descriptions follow it; a color on one of them wins. Neutral by default. */
  color?: ListItemTone;
  /** Overrides the row's accessible name, read from its title, description and value by default. */
  "aria-label"?: string;
};

/** The row. A `li` in a List, a `div` on its own; with onClick or href, one click target over all of it. */
function Root({ size: sizeProp, variant: variantProp, onClick, href, isSelected = false, disabled = false, color, className, children, "aria-label": ariaLabel, ...props }: ListItemRootProps) {
  const list = useContext(ListContext);
  const size = sizeProp ?? list?.size ?? "md";
  const variant = variantProp ?? list?.variant ?? "inset";
  const interactive = Boolean(onClick || href);
  const s = listItemStyles({ size, variant, interactive, selected: isSelected, dividers: Boolean(list?.dividers) });
  const contentId = useId();
  const trailingId = useId();
  const named = ariaLabel ? { "aria-label": ariaLabel } : { "aria-labelledby": `${contentId} ${trailingId}` };
  const current = isSelected ? { "aria-current": true as const } : {};
  const Tag = list ? "li" : "div";
  return (
    <ItemContext.Provider value={{ size, contentId, trailingId, color }}>
      <Tag data-slot="list-item" data-disabled={disabled || undefined} data-selected={isSelected || undefined} className={s.root({ className })} {...props}>
        {href && !disabled ? (
          <a data-slot="list-item-hit" href={href} onClick={onClick} className={s.hit()} {...named} {...current} />
        ) : interactive ? (
          <button data-slot="list-item-hit" type="button" disabled={disabled} onClick={onClick} className={s.hit()} {...named} {...current} />
        ) : null}
        {children}
      </Tag>
    </ItemContext.Provider>
  );
}

// The picture props' sizes, by the row's: an Avatar xs, md or lg; an Entity icon sm, md or lg.
const PICTURE_SIZES = {
  sm: { avatar: "xs", entityIcon: "sm" },
  md: { avatar: "md", entityIcon: "md" },
  lg: { avatar: "lg", entityIcon: "lg" },
} as const;

/**
 * `icon` (16px, 20px or 24px by size, no tile), `avatar` or `entityIcon`, sized to the row; one at a time.
 * For anything else, like a Crypto icon or a Checkbox, pass it as children.
 */
export type ListItemLeadingProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & PictureProps & { children?: ReactNode };

/** What's before the text: an icon, an Avatar or an Entity icon from its props, or anything as children. */
function Leading({ icon, avatar, entityIcon, className, children, ...props }: ListItemLeadingProps) {
  const size = useContext(ItemContext).size;
  const s = listItemStyles({ size });
  const picture = renderPicture({ icon, avatar, entityIcon } as PictureProps, { ...PICTURE_SIZES[size], iconClassName: s.leadingIcon() });
  return (
    <div data-slot="list-item-leading" className={s.leading({ className })} {...props}>
      {picture ?? children}
    </div>
  );
}

/** The title and its description, taking the row's free width. */
function Content({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { size, contentId } = useContext(ItemContext);
  return <div id={contentId} data-slot="list-item-content" className={listItemStyles({ size }).content({ className })} {...props} />;
}

const tones = tv({
  base: "",
  variants: {
    color: {
      neutral: "text-neutral-prominent-default",
      muted: "text-neutral-subtle-default",
      success: "text-success-normal-default",
      warning: "text-warning-normal-default",
      danger: "text-danger-normal-default",
    },
  },
  defaultVariants: { color: "neutral" },
});

export type ListItemTone = NonNullable<VariantProps<typeof tones>["color"]>;

export type ListItemTitleProps = ComponentPropsWithoutRef<"span"> & {
  /** Neutral, the default; muted for something inactive; a status color only for what it means. */
  color?: ListItemTone;
  /** ListItem.Flags after the title, like a missing receipt. The title is cut before they are. */
  flags?: ReactNode;
};

/** What the row is: a merchant, a card's name, a person. One line, cut with an ellipsis; its flags after it, never cut. */
function Title({ color: colorProp, flags, className, children, ...props }: ListItemTitleProps) {
  const item = useContext(ItemContext);
  const color = colorProp ?? item.color;
  const s = listItemStyles({ size: item.size });
  const text = (
    <span data-slot="list-item-title" className={s.title({ className: tones({ color, className }) })} title={typeof children === "string" ? children : undefined} {...props}>
      {children}
    </span>
  );
  if (!flags) return text;
  return (
    <span className={s.titleRow()}>
      {text}
      <span data-slot="list-item-flags" className={s.flags()}>
        {flags}
      </span>
    </span>
  );
}

const flagTones = tv({
  base: "",
  variants: {
    color: {
      neutral: "text-neutral-normal-default",
      info: "text-info-normal-default",
      warning: "text-warning-normal-default",
      danger: "text-danger-normal-default",
    },
  },
  defaultVariants: { color: "warning" },
});

export type ListItemFlagProps = Omit<ComponentPropsWithoutRef<"button">, "color" | "children"> & {
  /** A Phosphor icon by its component. Warning by default. */
  icon?: PhosphorIcon;
  /** What it flags, like "Missing memo". Its accessible name. */
  label: string;
  /** Warning, the default, for something people owe it; danger when it's overdue or blocks something; info or neutral for a note. */
  color?: "neutral" | "info" | "warning" | "danger";
};

/**
 * A small icon after the title that says something about the row, like a missing receipt. It's a button, so it can be
 * a Hover card's or a Popover's trigger, where people see or fix what it flags: `<HoverCard.Trigger><ListItem.Flag label="Missing memo" /></HoverCard.Trigger>`.
 * Goes in Title's `flags`.
 */
function Flag({ icon: Shown = Warning, label, color, className, type = "button", ...props }: ListItemFlagProps) {
  const s = listItemStyles({ size: useContext(ItemContext).size });
  return (
    <button type={type} aria-label={label} data-slot="list-item-flag" className={s.flag({ className: flagTones({ color, className }) })} {...props}>
      <Shown aria-hidden className={s.flagIcon()} />
    </button>
  );
}

export type ListItemDescriptionProps = ComponentPropsWithoutRef<"span"> & {
  /** A Phosphor icon before the text, by its component, like a bank before "ACH": 12px, 16px at lg, in the text's color. */
  icon?: PhosphorIcon;
  /** An Entity icon before the text, without size, like a card's art before its name: sm, md at lg. */
  entityIcon?: PictureEntityIcon;
};

/** A second line, under the title or under the value: a kind, a date, a card. One line, cut with an ellipsis; a picture before it, never cut. */
function Description({ icon: Shown, entityIcon, className, children, ...props }: ListItemDescriptionProps) {
  const { size, color } = useContext(ItemContext);
  const s = listItemStyles({ size });
  // In a colored row, the second line takes the row's color too; neutral keeps its own, a step lighter.
  const tone = color && color !== "neutral" ? tones({ color }) : undefined;
  const text = (
    <span data-slot="list-item-description" className={s.description({ className: cn(tone, className) })} title={typeof children === "string" ? children : undefined} {...props}>
      {children}
    </span>
  );
  const picture = Shown ? (
    <Shown aria-hidden className={s.descriptionIcon()} />
  ) : entityIcon ? (
    <EntityIcon {...(entityIcon as EntityIconProps)} size={size === "lg" ? "md" : "sm"} />
  ) : null;
  if (!picture) return text;
  return (
    <span className={s.descriptionRow({ className: tone })}>
      {picture}
      {text}
    </span>
  );
}

/** What's at the end, right-aligned: a Value over a Description, or a Badge. Never cut. */
function Trailing({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  const { size, trailingId } = useContext(ItemContext);
  return <div id={trailingId} data-slot="list-item-trailing" className={listItemStyles({ size }).trailing({ className })} {...props} />;
}

export type ListItemValueProps = ComponentPropsWithoutRef<"span"> & {
  /** Neutral, the default; success or danger for money in and out only where the sign alone isn't enough. */
  color?: ListItemTone;
};

/** A number at the end, like an amount or a balance, in the title's style with even-width digits. */
function Value({ color: colorProp, className, ...props }: ListItemValueProps) {
  const item = useContext(ItemContext);
  const color = colorProp ?? item.color;
  const s = listItemStyles({ size: item.size });
  return <span data-slot="list-item-value" className={s.value({ className: tones({ color, className }) })} {...props} />;
}

/** Controls at the very end, like an IconButton or a Switch. They take their own clicks in a clickable row. */
function Actions({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="list-item-actions" className={listItemStyles().actions({ className })} {...props} />;
}

/** A caret at the end, for a row that opens something deeper, like a sub-screen. */
function Caret({ className }: { className?: string }) {
  return <CaretRight aria-hidden data-slot="list-item-caret" className={listItemStyles().caret({ className })} />;
}

export const ListItem = { Root, Leading, Content, Title, Flag, Description, Trailing, Value, Actions, Caret };
