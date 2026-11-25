// Class lists shared by several components, so related parts look and move the same everywhere.
// Literal strings, so Tailwind sees them.

/** Keyboard focus: Slash's 2px gold ring, 1px out. */
export const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

/** A floating surface: select popups and tooltips. */
export const floating = "rounded-md border border-neutral-normal-default bg-surface-neutral text-neutral-prominent-default shadow-lg outline-none";

/** Open and close: a quick fade and a small scale from where it opens. */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

/** Hover is instant; leaving eases out over 100ms. */
export const hoverMotion = "transition-colors duration-100 ease-out hover:transition-none";
