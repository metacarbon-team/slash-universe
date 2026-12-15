"use client";

// Skeleton: where content is still loading, a block in its shape, so the page keeps its layout and
// nothing jumps when the content comes in. A muted fill that pulses gently; still with reduced motion.
//
//   <Skeleton width={120} height={20} />            a block, like a button or a figure
//   <Skeleton shape="circle" size={32} />           an avatar
//   <Skeleton shape="text" lines={3} />             a paragraph: 12px bars on 20px lines, the last shorter
//   <Skeleton loading={!data}><Badge>…</Badge></Skeleton>   takes the content's own size, then shows it
//   <Skeleton variant="pixels" shape="text" lines={2} />   any shape, as a grid of accent pixels that twinkle
//
// The blocks are hidden from screen readers. Set aria-busy on the region that's loading.

import type { CSSProperties, ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const skeletonStyles = tv({
  slots: {
    block: "block shrink-0",
    lines: "flex flex-col",
    // A 12px bar in the middle of a 20px line, like body text.
    line: "flex h-5 items-center",
  },
  variants: {
    shape: {
      rect: { block: "rounded-sm" },
      circle: { block: "rounded-full" },
      text: { block: "h-3 w-full rounded-xs" },
    },
    // Solid, the default: the muted fill that pulses. Pixels: a grid of accent pixels that twinkle.
    variant: {
      solid: { block: "bg-neutral-muted-default motion-safe:animate-pulse" },
      pixels: { block: "skeleton-pixels" },
    },
  },
  defaultVariants: { shape: "rect", variant: "solid" },
});

type Size = number | string;
const px = (value: Size | undefined) => (typeof value === "number" ? `${value}px` : value);

export type SkeletonProps = VariantProps<typeof skeletonStyles> & {
  /** Width, in px or any CSS length. A block fills its container by default; a circle takes `size`. */
  width?: Size;
  /** Height, in px or any CSS length. 20 by default for a block. */
  height?: Size;
  /** A circle's diameter. 32 by default. */
  size?: Size;
  /** How many lines of text. 1 by default; with more, the last is 60% wide. */
  lines?: number;
  /** With children: the skeleton takes their size while true, and shows them once false. */
  loading?: boolean;
  children?: ReactNode;
  className?: string;
};

export function Skeleton({ shape = "rect", variant, width, height, size = 32, lines = 1, loading = true, children, className }: SkeletonProps) {
  const s = skeletonStyles({ shape, variant });
  // Around content: its own size, the content hidden inside until it has loaded.
  if (children != null) {
    if (!loading) return <>{children}</>;
    return (
      <span aria-hidden className={s.block({ className: `w-fit [&>*]:invisible ${className ?? ""}` })}>
        {children}
      </span>
    );
  }
  if (shape === "text") {
    return (
      <span aria-hidden className={s.lines({ className })} style={{ width: px(width) }}>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span key={i} className={s.line()}>
            <span className={s.block()} style={lines > 1 && i === lines - 1 ? { width: "60%" } : undefined} />
          </span>
        ))}
      </span>
    );
  }
  const style: CSSProperties =
    shape === "circle" ? { width: px(size), height: px(size) } : { width: px(width) ?? "100%", height: px(height) ?? "20px" };
  return <span aria-hidden className={s.block({ className })} style={style} />;
}
