"use client";

// Inline chip: a reference to a thing inside running text, like a card, a merchant, an account or a
// person, in an agent's message or a prompt. It takes the size of the text around it, sits on its
// baseline and never makes the line taller. Neutral only: it names a thing, never a state; a state is
// a Badge. Text by default, the picture and the name in medium, underlined on hover when it acts;
// filled in a prompt.
// A link with href, a button with onClick, a hover card with preview; unavailable when the thing is
// gone; selected and removable when filled.
//
//   <p>I froze <InlineChip leftSlot={<EntityIcon type="card" variant="gold" />} href="/cards/4821">Operations · 4821</InlineChip> for now.</p>
//   <InlineChip leftSlot={<Avatar name="Maya Chen" />} preview={<p>Maya Chen, Operations</p>}>Maya Chen</InlineChip>
//   <InlineChip variant="filled" removable onRemove={remove}>Maya Chen</InlineChip>
//   <InlineChip unavailable>Deleted card</InlineChip>

import { X } from "@phosphor-icons/react";
import type { ComponentPropsWithoutRef, MouseEventHandler, ReactNode } from "react";
import { focusRing, hoverMotion } from "../lib/styles";
import { tv } from "../lib/tv";
import { HoverCard } from "./hover-card";

export const inlineChipStyles = tv({
  slots: {
    // Sized in em, so it follows the text: 1.3em tall stays inside every text style's line, caption's
    // 18px included. On the text's baseline: the label is the first item that aligns by baseline, so
    // the chip's baseline is the label's.
    root: [
      "group/chip inline-flex max-w-64 min-w-0 items-baseline gap-[0.25em] align-baseline whitespace-nowrap",
      "rounded-xs leading-[1.3em] text-neutral-prominent-default no-underline antialiased",
    ],
    // An icon, Entity icon, Avatar or Crypto icon, drawn at the text's size, centered on the line.
    slot: "inline-flex shrink-0 self-center [&>*]:size-[1em] [&_svg]:size-[1em]",
    label: "min-w-0 truncate",
    remove: [
      "-mr-[0.1em] flex size-[1em] shrink-0 cursor-pointer items-center justify-center self-center rounded-xs text-neutral-normal-default transition-colors hover:bg-current/10",
      focusRing,
    ],
  },
  variants: {
    variant: {
      // The default, for running text like an agent's message: the picture and the name in medium and
      // the prominent text color, nothing around them. Medium is 525 in every text style.
      text: { label: "[font-weight:var(--text-body-medium--font-weight)]" },
      // A filled piece, like a neutral filled Badge with no border: in a prompt, where it's one piece
      // the cursor steps over, and can be selected or removed.
      filled: { root: "bg-neutral-prominent-default px-[0.3em]" },
    },
    // A link, a button or a hover card's trigger: a pointer and the focus ring; the hover is per variant.
    interactive: { true: { root: ["cursor-pointer", hoverMotion, focusRing] } },
    selected: { true: {} },
    // The thing it points to is gone or out of reach: quieter text, a faded picture, nothing to click.
    unavailable: { true: { root: "text-neutral-subtle-default", slot: "opacity-50" } },
  },
  compoundVariants: [
    // Text that acts: underlined on hover, in the text's color. At rest, medium and the prominent
    // color set it apart; an underline on every reference was too heavy.
    { variant: "text", interactive: true, class: { label: "decoration-1 underline-offset-2 group-hover/chip:underline" } },
    { variant: "filled", interactive: true, class: { root: "hover:bg-neutral-prominent-hover" } },
    // Picked in a prompt, like with the arrow keys before Backspace removes it: the accent fill.
    { variant: "filled", selected: true, class: { root: "bg-accent-prominent-default hover:bg-accent-prominent-default" } },
    { variant: "filled", unavailable: true, class: { root: "bg-neutral-prominent-disabled" } },
  ],
  defaultVariants: { variant: "text" },
});

type Common = {
  /** What it points to, by name, like Operations · 4821 or Maya Chen. Cut to fit at 256px. */
  children: ReactNode;
  /** Text, the default, in running text like an agent's message; filled in a prompt. */
  variant?: "text" | "filled";
  /** Before the label: an icon, an Entity icon, an Avatar or a Crypto icon, drawn at the text's size. */
  leftSlot?: ReactNode;
  /** Opens the thing it points to. Makes the chip a link. */
  href?: string;
  /** Does something with it, like opening a drawer. Makes the chip a button, unless it has href. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** More about it on hover and focus, in a Hover card: a balance, an owner, a status Badge. */
  preview?: ReactNode;
  /** Picked in a prompt. Filled only: text has no edge to show it. */
  selected?: boolean;
  /** The thing is gone or out of reach. No link, button or hover card. */
  unavailable?: boolean;
  /** A remove (×) button after the label, in a prompt. Filled only. */
  removable?: boolean;
  onRemove?: () => void;
  /** The remove button's name. Defaults to "Remove <label>". */
  removeAriaLabel?: string;
  className?: string;
};

export type InlineChipProps = Common & Omit<ComponentPropsWithoutRef<"span">, keyof Common | "color">;

export function InlineChip({ children, variant = "text", leftSlot, href, onClick, preview, selected: selectedProp, unavailable, removable: removableProp, onRemove, removeAriaLabel, className, ...props }: InlineChipProps) {
  const live = !unavailable;
  const asLink = live && href != null;
  const asButton = live && !asLink && onClick != null;
  const withPreview = live && preview != null;
  // Selected and removable belong to the prompt's filled chips; text ignores them.
  const selected = variant === "filled" && selectedProp;
  const removable = variant === "filled" && removableProp;
  const s = inlineChipStyles({ variant, interactive: asLink || asButton || withPreview, selected, unavailable });

  const content = (
    <>
      {leftSlot != null ? (
        <span aria-hidden className={s.slot()}>
          {leftSlot}
        </span>
      ) : null}
      <span className={s.label()} title={typeof children === "string" && !withPreview ? children : undefined}>
        {children}
      </span>
      {removable ? (
        <button
          type="button"
          aria-label={removeAriaLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")}
          // A chip can sit in a link or a clickable row; removing it never follows them too.
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onRemove?.();
          }}
          className={s.remove()}
        >
          <X aria-hidden />
        </button>
      ) : null}
    </>
  );

  // A button can't hold the remove button, so a removable chip with onClick stays a span that acts
  // as a button.
  const chip = asLink ? (
    <a href={href} onClick={onClick} className={s.root({ className })} {...props}>
      {content}
    </a>
  ) : asButton && !removable ? (
    <button type="button" onClick={onClick} className={s.root({ className })} {...props}>
      {content}
    </button>
  ) : asButton ? (
    <span
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      className={s.root({ className })}
      {...props}
    >
      {content}
    </span>
  ) : (
    // A hover card's trigger takes focus, so the keyboard reaches what it shows.
    <span tabIndex={withPreview ? 0 : undefined} aria-disabled={unavailable || undefined} className={s.root({ className })} {...props}>
      {content}
    </span>
  );

  if (!withPreview) return chip;
  return (
    <HoverCard.Root>
      <HoverCard.Trigger>{chip}</HoverCard.Trigger>
      <HoverCard.Popup>{preview}</HoverCard.Popup>
    </HoverCard.Root>
  );
}
