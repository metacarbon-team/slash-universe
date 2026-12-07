// Kbd: a key or a shortcut, like ⌘K, in a hint, a tooltip or a menu's meta.
// Modifiers come first, in the Mac's order and symbols; screen readers hear
// their names.
//
//   <Kbd meta>K</Kbd>
//   <Kbd>Esc</Kbd>
//   <Kbd meta shift size="sm">P</Kbd>

import type { ReactNode } from "react";
import { tv } from "../lib/tv";

export const kbdStyles = tv({
  base: "inline-flex shrink-0 items-center justify-center gap-0.5 rounded-xs bg-primary text-secondary material-small",
  variants: {
    size: {
      sm: "h-4 min-w-4 px-1 text-mono-label-11",
      md: "h-5 min-w-5 px-1 text-mono-label-12",
    },
  },
  defaultVariants: { size: "md" },
});

// The Mac's order: Control, Option, Shift, Command.
const MODIFIERS = [
  { key: "ctrl", symbol: "⌃", name: "Control" },
  { key: "alt", symbol: "⌥", name: "Option" },
  { key: "shift", symbol: "⇧", name: "Shift" },
  { key: "meta", symbol: "⌘", name: "Command" },
] as const;

export type KbdProps = {
  /** Command, ⌘. */
  meta?: boolean;
  /** Shift, ⇧. */
  shift?: boolean;
  /** Option, ⌥. */
  alt?: boolean;
  /** Control, ⌃. */
  ctrl?: boolean;
  /** sm, 16px, beside small text or in a menu; md, 20px, in hints and on the page. */
  size?: "sm" | "md";
  /** The key, like K, Enter or Esc. */
  children?: ReactNode;
  className?: string;
};

export function Kbd({ meta, shift, alt, ctrl, size, children, className }: KbdProps) {
  const on = { ctrl, alt, shift, meta };
  return (
    <kbd className={kbdStyles({ size, className })}>
      {MODIFIERS.filter((m) => on[m.key]).map((m) => (
        <span key={m.key}>
          <span aria-hidden>{m.symbol}</span>
          <span className="sr-only">{m.name} </span>
        </span>
      ))}
      {children}
    </kbd>
  );
}
