"use client";

// Separator: a line between groups of content, like sections of a panel or
// groups of buttons in a row. Screen readers announce it as a separator.
//
//   <Separator />
//   <Separator orientation="vertical" />
//   <Separator variant="primary" />

import { Separator as Base } from "@base-ui/react/separator";
import { tv } from "../lib/tv";

export const separatorStyles = tv({
  base: "shrink-0",
  variants: {
    orientation: {
      horizontal: "w-full border-t",
      vertical: "self-stretch border-l",
    },
    variant: {
      secondary: "border-divider-secondary",
      primary: "border-divider-primary",
    },
  },
  defaultVariants: { orientation: "horizontal", variant: "secondary" },
});

export type SeparatorProps = Omit<Base.Props, "className" | "render" | "children"> & {
  /** secondary, between items and groups; primary, between a page's sections. */
  variant?: "secondary" | "primary";
  className?: string;
};

export function Separator({ orientation, variant, className, ...props }: SeparatorProps) {
  return <Base orientation={orientation} className={separatorStyles({ orientation, variant, className })} {...props} />;
}
