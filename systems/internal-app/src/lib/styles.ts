// Class lists shared by several components, so related parts look and move
// the same everywhere. Literal strings, so Tailwind sees them.

/** A floating surface: menus, selects, popovers. */
export const floating = "rounded-md bg-primary material-popover outline-none";

/** Open and close: a quick fade; a slight scale only when motion is welcome. */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,scale] duration-(--duration-base) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98";

/** One row in a menu, select or switcher. Grows from its padding. */
export const listItem =
  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 text-primary outline-none select-none data-disabled:text-disabled data-highlighted:bg-muted";

/** The icon slot at the start of a row: sizes a bare icon, leaves a tile alone. */
export const listIcon = "flex shrink-0 text-secondary [&>svg]:size-icon-md";

/** The small label above a group of rows. */
export const listLabel = "px-2 pt-1.5 pb-1 text-label-12-medium text-tertiary";

/** The frame of a text field or a select trigger. */
export const fieldFrame =
  "flex w-full min-w-0 items-center gap-2 rounded-sm border border-tertiary bg-primary text-primary transition hover:border-secondary has-[:disabled]:border-tertiary has-[:disabled]:bg-secondary has-[:disabled]:text-disabled has-aria-invalid:border-danger data-invalid:border-danger";

/** Field heights and text, by size. */
export const fieldSize = {
  sm: "h-control-sm px-2 text-label-13",
  md: "h-control-md px-2.5 text-label-14",
  lg: "h-control-lg px-3 text-label-14",
} as const;

/** Keyboard focus on a field: a 2px ring over its border. */
export const fieldFocus = "focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-focus";
