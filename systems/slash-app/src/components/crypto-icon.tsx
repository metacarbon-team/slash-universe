"use client";

// Crypto icon: a network's or a stablecoin's own mark, in its brand colors, where crypto shows up:
// beside a wallet's network, an amount's token, or in an avatar's badge.
//
//   <CryptoIcon name="base" />
//   <CryptoIcon name="usdc" size="md" />
//   <CryptoIcon name="ethereum" color="subtle" />   one shape in a system color
//
// The marks are @web3icons/core's branded set; crypto-marks.ts lists the ones the system carries.
import { useId, type ComponentPropsWithoutRef } from "react";
import { tv, type VariantProps } from "../lib/tv";
import { CRYPTO_MARKS, markParts } from "./crypto-marks";

export type CryptoIconName = keyof typeof CRYPTO_MARKS;

/** The networks and tokens there are marks for, in order. */
export const CRYPTO_ICON_NAMES = Object.keys(CRYPTO_MARKS) as CryptoIconName[];

export const cryptoIconStyles = tv({
  base: "inline-block shrink-0",
  variants: {
    // The icon scale: 16px beside body text, like Phosphor's medium icons.
    size: {
      xs: "size-icons-xs",
      sm: "size-icons-sm",
      md: "size-icons-md",
      lg: "size-icons-lg",
      xl: "size-icons-xl",
    },
    // Brand keeps the mark's own colors; the rest draw its mono shape in a system text color.
    color: {
      brand: "",
      current: "",
      neutral: "text-neutral-prominent-default",
      subtle: "text-neutral-subtle-default",
      accent: "text-accent-prominent-default",
      info: "text-info-prominent-default",
      success: "text-success-prominent-default",
      warning: "text-warning-prominent-default",
      danger: "text-danger-prominent-default",
    },
  },
  defaultVariants: { size: "md", color: "brand" },
});

export type CryptoIconProps = Omit<ComponentPropsWithoutRef<"svg">, "children" | "name"> &
  VariantProps<typeof cryptoIconStyles> & {
    /** The network, like `ethereum` or `base`, or the token, like `usdc`. */
    name: CryptoIconName;
    /** Read out in place of the mark's name. Leave it out beside text that names it, and the icon is hidden. */
    label?: string;
  };

/** A network's or a stablecoin's mark. Hidden from screen readers unless it has a label. */
export function CryptoIcon({ name, label, size, color, className, ...props }: CryptoIconProps) {
  const entry = CRYPTO_MARKS[name];
  const mark = markParts(!color || color === "brand" ? entry.svg : entry.mono);
  // Gradients and clip paths have ids: make them unique, so two marks on a page don't share one.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const markup = mark.markup.replace(/(id="|url\(#|href="#)([^")]+)/g, (_, pre, id) => `${pre}${uid}-${id}`);
  return (
    <svg
      viewBox={mark.viewBox}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-crypto={name}
      className={cryptoIconStyles({ size, color, className })}
      dangerouslySetInnerHTML={{ __html: markup }}
      {...props}
    />
  );
}
