"use client";

// Separator: Slash's Divider. A 1px line between groups of content, like sections of a panel or
// groups of buttons in a toolbar. Horizontal by default; vertical stretches to its row's height.
// Screen readers announce it as a separator.
//
//   <Separator />
//   <Separator orientation="vertical" />
//   <Separator variant="strong" />

import { Separator as Base } from "@base-ui/react/separator";
import { tv, type VariantProps } from "../lib/tv";

// A border, not a fill, so the line takes the system's border colors.
export const separatorStyles = tv({
  base: "shrink-0 border-0",
  variants: {
    orientation: {
      horizontal: "w-full border-t",
      vertical: "self-stretch border-l",
    },
    variant: {
      // Slash's neutral divider: between items and groups.
      subtle: "border-neutral-subtle-default",
      // Slash's darker divider: between a page's sections, or on a filled surface.
      strong: "border-neutral-muted-default",
    },
  },
  defaultVariants: { orientation: "horizontal", variant: "subtle" },
});

export type SeparatorProps = Omit<Base.Props, "className" | "render" | "children"> &
  VariantProps<typeof separatorStyles> & {
    className?: string;
  };

export function Separator({ orientation, variant, className, ...props }: SeparatorProps) {
  return <Base orientation={orientation ?? "horizontal"} className={separatorStyles({ orientation, variant, className })} {...props} />;
}
