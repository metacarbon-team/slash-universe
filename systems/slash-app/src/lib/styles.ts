// Class lists shared by several components, so related parts look and move the same everywhere.
// Literal strings, so Tailwind sees them.

/** Keyboard focus: Slash's 2px gold ring, 1px out. outline-none sets Tailwind's outline style to none,
 *  and outline-2 reads it, so the ring sets it back to solid. */
export const focusRing = "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

/** A floating surface: select popups and tooltips. */
export const floating = "rounded-md border border-neutral-normal-default bg-surface-neutral text-neutral-prominent-default shadow-lg outline-none";

/** A row in a floating list, like a select's option, a menu item or a combobox's option. Highlighted
 *  takes the hover wash; selected the accent wash. */
export const listItem = [
  "flex cursor-default items-center gap-2 rounded-sm py-2 pr-2 pl-2.5 outline-none select-none",
  "typography-body-regular text-neutral-prominent-default",
  "transition-colors duration-100 ease-out data-highlighted:bg-interactive-neutral-normal-hover data-highlighted:transition-none",
  "data-selected:bg-interactive-accent-normal-default data-disabled:cursor-not-allowed data-disabled:opacity-50",
].join(" ");

/** A group's label in a floating list. */
export const listGroupLabel = "cursor-default py-1 pr-4 pl-2 typography-caption-medium text-neutral-normal-default select-none";

/** A line between groups in a floating list. */
export const listSeparator = "mx-2 my-1 h-px bg-neutral-muted-default";

/** The gold check at the end of a picked row, like a menu's radio item or a combobox's option. A
 *  fixed 12px slot, so labels line up whether the row is picked or not. */
export const listIndicator = "flex size-3 shrink-0 items-center justify-center text-accent-normal-default [&_svg]:size-icons-xs";

/** A floating list's popup: no taller than the space it has. Its list scrolls in a ListScroll. */
export const listPopup = "flex max-h-(--available-height) flex-col overflow-hidden";

/** Open and close: a quick fade and a small scale from where it opens. */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

/** Hover is instant; leaving eases out over 100ms. */
export const hoverMotion = "transition-colors duration-100 ease-out hover:transition-none";

/** Tooltip's and Hover card's frame: a white card in 2px of their color, blurred behind, like a toast's. */
export const tintFrame = "border border-neutral-normal-default p-0.5 shadow-md backdrop-blur-xs";
/** The white card inside a tinted frame. */
export const tintCard = "overflow-hidden bg-surface-neutral shadow-sm";
/** A tinted frame's colors: the frame, and its status icon. */
export const tints = {
  neutral: { frame: "bg-neutral-muted-default", icon: "text-neutral-subtle-default" },
  info: { frame: "bg-info-prominent-default", icon: "text-info-subtle-default" },
  success: { frame: "bg-success-prominent-default", icon: "text-success-subtle-default" },
  warning: { frame: "bg-warning-prominent-default", icon: "text-warning-subtle-default" },
  danger: { frame: "bg-danger-prominent-default", icon: "text-danger-subtle-default" },
} as const;
export type TintColor = keyof typeof tints;
