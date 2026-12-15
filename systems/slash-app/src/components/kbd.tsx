// Kbd: a keyboard shortcut, like ⌘K beside a search field or a menu item. One key cap: the modifiers
// as their symbols, in Apple's order (⌃ ⌥ ⇧ ⌘), then the key. Screen readers hear the keys' names.
//
//   <Kbd meta>K</Kbd>
//   <Kbd>/</Kbd>
//   <Kbd shift meta size="sm">P</Kbd>

import type { ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const kbdStyles = tv({
  base: [
    "inline-flex shrink-0 items-center justify-center gap-0.5 border font-sans whitespace-nowrap select-none",
    "border-neutral-normal-default bg-neutral-prominent-default text-neutral-normal-default",
    "disabled-in:border-neutral-normal-disabled disabled-in:text-neutral-subtle-disabled",
  ],
  variants: {
    size: {
      sm: "h-4 min-w-4 rounded-2xs px-1 typography-tiny-medium",
      md: "h-5 min-w-5 rounded-xs px-1 typography-caption-medium",
    },
  },
  defaultVariants: { size: "md" },
});

const MODIFIERS = [
  ["ctrl", "⌃", "Control"],
  ["alt", "⌥", "Option"],
  ["shift", "⇧", "Shift"],
  ["meta", "⌘", "Command"],
] as const;

export type KbdProps = ComponentPropsWithoutRef<"kbd"> &
  VariantProps<typeof kbdStyles> & {
    /** ⌘, Command. */
    meta?: boolean;
    /** ⇧, Shift. */
    shift?: boolean;
    /** ⌥, Option. */
    alt?: boolean;
    /** ⌃, Control. */
    ctrl?: boolean;
  };

/** A keyboard shortcut in one key cap. Its children are the key, like K or /. */
export function Kbd({ meta, shift, alt, ctrl, size, className, children, ...props }: KbdProps) {
  const on = { meta, shift, alt, ctrl };
  const mods = MODIFIERS.filter(([key]) => on[key]);
  const named = typeof children === "string" || typeof children === "number";
  const label = mods.length && named ? [...mods.map(([, , name]) => name), String(children)].join(" ") : undefined;
  return (
    <kbd aria-label={label} className={kbdStyles({ size, className })} {...props}>
      {mods.map(([key, symbol]) => (
        <span key={key} aria-hidden={label ? true : undefined}>
          {symbol}
        </span>
      ))}
      {label ? <span aria-hidden>{children}</span> : children}
    </kbd>
  );
}
