// Class lists shared by several components, so related parts look and move
// the same everywhere. Literal strings, so Tailwind sees them.

/** A floating surface: menus, selects, popovers. */
export const floating = "rounded-md bg-primary material-popover outline-none";

/** Open and close: a quick fade; a slight scale only when motion is welcome. */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,scale] duration-(--duration-base) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98";

/** popupMotion for a React Aria popover: the same fade and scale, from React Aria's entering and exiting states. */
export const ariaPopupMotion =
  "origin-(--trigger-anchor-point) transition-[opacity,scale] duration-(--duration-base) data-entering:opacity-0 data-exiting:opacity-0 motion-safe:data-entering:scale-98 motion-safe:data-exiting:scale-98";

/**
 * A panel that opens to its content's height and closes to none: Collapsible's and Accordion's. Pair it
 * with `h-(--collapsible-panel-height)` or `h-(--accordion-panel-height)`, and pad what's inside, not the panel.
 * It reaches 4px past its sides, so the focus ring of a control at the edge isn't cut off.
 */
export const panelMotion =
  "-mx-1 overflow-hidden px-1 transition-[height] duration-(--duration-base) motion-reduce:transition-none data-starting-style:h-0 data-ending-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden";

/** One row in a menu, select or switcher. Grows from its padding. */
export const listItem =
  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-label-14 text-primary outline-none select-none data-disabled:text-disabled data-highlighted:bg-muted";

/** The icon slot at the start of a row: sizes a bare icon, leaves a tile alone. */
export const listIcon = "flex shrink-0 text-secondary [&>svg]:size-icon-md";

/**
 * Keyboard focus on a React Aria cell, like a table's or a calendar's: the ring just inside its edge,
 * so it isn't hidden under the next cell. React Aria knows when focus came from the keyboard, so its
 * data-focus-visible draws the ring, not :focus-visible; outline-none also turns off the style that
 * outline-2 reads, so the ring sets outline-solid again.
 */
export const ariaFocusRing =
  "outline-none data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-solid data-focus-visible:outline-focus";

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

/** A field's label, a group of options' legend, a slider's label. */
export const fieldLabel = "text-label-13-medium text-primary data-disabled:text-disabled";

/** The hint under a field or a group of options. */
export const fieldHint = "text-body-12 text-tertiary";

/** The error under a field or a group of options, in place of the hint. */
export const fieldError = "text-body-12 text-danger";

/** A checkbox or radio with its label: the whole row clicks, and the box lines up with the first line. */
export const choiceRow = "group/choice flex cursor-default items-start gap-2 text-label-14 text-primary data-disabled:text-disabled";

/** The 16px box of a checkbox or radio, unchecked: the strongest border, a light fill on hover, red when invalid. */
export const choiceBox =
  "relative mt-0.5 flex size-4 shrink-0 items-center justify-center border border-primary bg-primary transition not-data-disabled:hover:bg-tertiary not-data-disabled:group-hover/choice:bg-tertiary data-invalid:border-danger data-disabled:border-tertiary data-disabled:bg-muted";

/** The inverse fill of a checked box, over its border. Its mark takes the text color. */
export const choiceFill =
  "absolute -inset-px flex items-center justify-center bg-inverse-primary text-inverse-primary data-disabled:bg-selected data-disabled:text-disabled";

/** The hint under an option, lined up with its label. */
export const choiceHint = "pl-6 text-body-13 text-tertiary";
