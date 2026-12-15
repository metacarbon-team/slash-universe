"use client";

// Avatar: a person or a company, as a photo, initials or an icon, on Slash's bordered rounded square.
// A photo shows when it loads; until then, and if it fails, the initials or the icon do. Avatar.Group
// overlaps a few and counts the rest.
//
//   <Avatar name="Maya Chen" />
//   <Avatar name="Figma" src="/logos/figma.png" />
//   <Avatar icon={Bank} name="Operating account" color="info" />
//
//   <Avatar.Group size="xs" max={3}>
//     {people.map((p) => <Avatar key={p.id} name={p.name} />)}
//   </Avatar.Group>

import { Avatar as Base } from "@base-ui/react/avatar";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Children, createContext, isValidElement, useContext, type ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const avatarStyles = tv({
  slots: {
    root: "relative inline-flex shrink-0 items-center justify-center overflow-hidden border select-none",
    image: "size-full object-cover object-center",
    fallback: "flex size-full items-center justify-center uppercase",
    icon: "shrink-0",
  },
  variants: {
    size: {
      // Two initials at tiny's 11px touch a 20px square's edges: 10px, with no letter spacing, fits.
      xs: { root: "size-5 rounded-xs typography-tiny-medium text-[10px] tracking-normal", icon: "size-icons-xs" },
      sm: { root: "size-6 rounded-sm typography-tiny-medium", icon: "size-icons-sm" },
      md: { root: "size-8 rounded-sm typography-body-medium", icon: "size-icons-md" },
      lg: { root: "size-10 rounded-md typography-title-regular", icon: "size-icons-lg" },
      xl: { root: "size-12 rounded-md typography-title-regular", icon: "size-icons-xl" },
      "2xl": { root: "size-14 rounded-md typography-h3-medium", icon: "size-icons-xl" },
    },
    // The fill, border and content color. A family marks a state, never who it is.
    color: {
      neutral: { root: "border-neutral-normal-default bg-neutral-normal-default text-neutral-subtle-default" },
      accent: { root: "border-accent-normal-default bg-accent-subtle-default text-accent-subtle-default" },
      info: { root: "border-info-normal-default bg-info-subtle-default text-info-subtle-default" },
      success: { root: "border-success-normal-default bg-success-subtle-default text-success-subtle-default" },
      warning: { root: "border-warning-normal-default bg-warning-subtle-default text-warning-normal-default" },
      danger: { root: "border-danger-normal-default bg-danger-subtle-default text-danger-normal-default" },
    },
    // A photo or a logo: white behind it, for transparent logos, and a neutral edge, whatever the color.
    image: { true: { root: "border-neutral-subtle-default bg-surface-neutral" } },
  },
  defaultVariants: { size: "md", color: "neutral", image: false },
});

/** The group's overlap, and the halo that keeps each avatar apart from the one under it. */
export const avatarGroupStyles = tv({
  slots: {
    root: "inline-flex items-center",
    // A 2px ring in the page's surface color around each avatar, the count included. A box shadow,
    // so the avatar's own clipping doesn't hide it.
    halo: "shadow-[0_0_0_2px_var(--background-color-surface-neutral)]",
  },
  variants: {
    // Each avatar overlaps the one before it, more as they grow; with the halo's 2px on top, the
    // initials stay clear.
    size: {
      xs: { root: "-space-x-0.5" },
      sm: { root: "-space-x-0.5" },
      md: { root: "-space-x-1" },
      lg: { root: "-space-x-1.5" },
      xl: { root: "-space-x-1.5" },
      "2xl": { root: "-space-x-1.5" },
    },
  },
  defaultVariants: { size: "md" },
});

type AvatarVariants = VariantProps<typeof avatarStyles>;
type AvatarSize = NonNullable<AvatarVariants["size"]>;

// A group sets its avatars' size and gives them a halo; an avatar's own size wins.
const AvatarGroupContext = createContext<{ size?: AvatarSize; inGroup: boolean }>({ inGroup: false });

/** First letters of the first and last words: "Maya Chen" is MC, "Figma" is F. */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  return words.length === 1 ? words[0][0] : words[0][0] + words[words.length - 1][0];
}

export type AvatarProps = Omit<ComponentPropsWithoutRef<"span">, "color" | "children"> &
  Omit<AvatarVariants, "image"> & {
    /** Who or what it is: a person or a company. The initials and the accessible name come from it. */
    name: string;
    /** A photo or a logo. The initials, or the icon, show while it loads and if it fails. */
    src?: string;
    /** A Phosphor icon in place of the initials, by its component: `icon={Bank}`. For a thing, like an account. */
    icon?: PhosphorIcon;
  };

function AvatarRoot({ name, src, icon: Icon, size, color, className, ...props }: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const s = avatarStyles({ size: size ?? group.size, color, image: Boolean(src) });
  const halo = group.inGroup ? avatarGroupStyles().halo() : undefined;
  return (
    <Base.Root role="img" aria-label={name} className={s.root({ class: [halo, className] })} {...props}>
      {src ? <Base.Image src={src} alt="" className={s.image()} /> : null}
      <Base.Fallback className={s.fallback()}>{Icon ? <Icon aria-hidden className={s.icon()} /> : initials(name)}</Base.Fallback>
    </Base.Root>
  );
}

export type AvatarGroupProps = ComponentPropsWithoutRef<"div"> & {
  /** How many avatars show before the rest become a count, like +4. All of them by default. */
  max?: number;
  /** The size of every avatar in the group. Slash's tables use xs. */
  size?: AvatarSize;
};

/** A few avatars, overlapping by 2 to 6px with their size, each with a halo, then the rest as a count in an avatar. Name it with aria-label, like "Cardholders". */
function AvatarGroup({ max, size, className, children, ...props }: AvatarGroupProps) {
  const s = avatarGroupStyles({ size });
  // The count is an avatar of the same size, neutral, with +N in place of initials.
  const more = avatarStyles({ size: size ?? "md", color: "neutral" });
  const avatars = Children.toArray(children).filter(isValidElement);
  const shown = max !== undefined ? avatars.slice(0, Math.max(0, max)) : avatars;
  const rest = avatars.length - shown.length;
  return (
    <AvatarGroupContext.Provider value={{ size, inGroup: true }}>
      <div role="group" className={s.root({ className })} {...props}>
        {shown}
        {rest > 0 ? (
          <span className={more.root({ class: s.halo() })}>
            <span aria-hidden className={more.fallback({ class: "normal-case tabular-nums" })}>
              +{rest}
            </span>
            <span className="sr-only">and {rest} more</span>
          </span>
        ) : null}
      </div>
    </AvatarGroupContext.Provider>
  );
}

/** Slash's avatar, with Avatar.Group for several. */
export const Avatar = Object.assign(AvatarRoot, { Group: AvatarGroup });
