// Skeleton: a placeholder in the shape of content that's on its way, so the
// layout doesn't jump when it arrives. Size it with className, like the content
// it stands for; mark the region that's loading with aria-busy.
//
//   <div aria-busy className="flex items-center gap-3">
//     <Skeleton shape="circle" className="size-avatar-md" />
//     <Skeleton className="my-1 h-3 w-40" />   a 20px line of text
//   </div>

import type { ComponentProps } from "react";
import { tv, type VariantProps } from "../lib/tv";

// A slow pulse; a still fill when reduced motion is on.
export const skeletonStyles = tv({
  base: "block shrink-0 bg-muted motion-safe:animate-pulse",
  variants: {
    shape: {
      rect: "rounded-sm",
      circle: "rounded-full",
    },
  },
  defaultVariants: { shape: "rect" },
});

export type SkeletonProps = Omit<ComponentProps<"span">, "children"> & VariantProps<typeof skeletonStyles>;

/** Hidden from screen readers: the region around it says it's loading. */
export function Skeleton({ shape, className, ...props }: SkeletonProps) {
  return <span aria-hidden className={skeletonStyles({ shape, className })} {...props} />;
}
