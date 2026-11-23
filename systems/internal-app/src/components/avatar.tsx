// Avatar: a person (initials, or a photo when there is one) or a thing (an
// icon tile, like a space or a canvas). Gray, unless a tone marks a state.
// Default is quiet, for product UI; outlined adds a ring and a soft shadow, for emphasis.

import { Avatar as Base } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// Classes merge in this order, last wins: base, size, shape, tile, variant, tone, inverse.
// So an outlined tile takes the outlined fill, a tone takes over either fill, and inverse takes over all.
export const avatarStyles = tv({
  base: "inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted text-secondary select-none [&_img]:size-full [&_img]:object-cover",
  variants: {
    size: {
      sm: "size-avatar-sm text-label-10-medium [&_svg]:size-icon-sm",
      md: "size-avatar-md text-label-12-medium [&_svg]:size-icon-md",
      lg: "size-avatar-lg text-label-14-medium [&_svg]:size-icon-md",
    },
    shape: {
      round: "rounded-full",
      square: "",
    },
    tile: {
      true: "bg-tertiary material-small",
    },
    variant: {
      default: "",
      outlined: "bg-primary text-primary material-small",
    },
    tone: {
      neutral: "",
      info: "bg-info text-info",
      success: "bg-success text-success",
      warning: "bg-warning text-warning",
      danger: "bg-danger text-danger",
    },
    inverse: {
      true: "bg-inverse-primary text-inverse-primary",
    },
  },
  compoundVariants: [
    { shape: "square", size: "sm", class: "rounded-xs" },
    { shape: "square", size: ["md", "lg"], class: "rounded-md" },
    // Outlined in a tone: the ring takes the status color too.
    { variant: "outlined", tone: "info", class: "material-info" },
    { variant: "outlined", tone: "success", class: "material-success" },
    { variant: "outlined", tone: "warning", class: "material-warning" },
    { variant: "outlined", tone: "danger", class: "material-danger" },
  ],
  defaultVariants: { size: "md", shape: "round", variant: "default", tone: "neutral" },
});

/** First letters of the first two words: "Maya Chen" is MC. */
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export type AvatarProps = Omit<VariantProps<typeof avatarStyles>, "tile"> & {
  /** Who or what it shows. Becomes the initials and the accessible name. Leave it out for a decorative tile. */
  name?: string;
  /** A photo. Initials show while it loads, and if it fails. */
  src?: string;
  /** An icon instead of initials: makes it an icon tile. */
  icon?: ReactNode;
  className?: string;
};

export function Avatar({ name, src, icon, size, shape, variant, tone, inverse, className }: AvatarProps) {
  const label = name ? { role: "img", "aria-label": name } : { "aria-hidden": true };
  return (
    <Base.Root
      {...label}
      // Inverse is always gray: it marks the current space, not a state.
      className={avatarStyles({ size, shape, variant, tone: inverse ? "neutral" : tone, inverse, tile: !!icon && !inverse, className })}
    >
      {src ? <Base.Image src={src} alt="" /> : null}
      <Base.Fallback>{icon ?? (name ? initials(name) : null)}</Base.Fallback>
    </Base.Root>
  );
}
