"use client";

// Skeleton: where content is still loading, a block in its shape, so the page keeps its layout and
// nothing jumps when the content comes in. A muted fill that pulses gently; still with reduced motion.
//
//   <Skeleton width={120} height={20} />            a block, like a button or a figure
//   <Skeleton shape="circle" size={32} />           an avatar
//   <Skeleton shape="text" lines={3} />             a paragraph: 12px bars on 20px lines, the last shorter
//   <Skeleton loading={!data}><Badge>…</Badge></Skeleton>   takes the content's own size, then shows it
//   <Skeleton focused width={172} height={32} />     the field being filled in now, like the one a form
//                                                     beside a preview is on: an accent outline in a halo
//                                                     of accent pixels that twinkle
//
// The blocks are hidden from screen readers. Set aria-busy on the region that's loading.

import type { CSSProperties, ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const skeletonStyles = tv({
  slots: {
    block: "block shrink-0 bg-neutral-muted-default motion-safe:animate-pulse",
    lines: "flex flex-col",
    // A 12px bar in the middle of a 20px line, like body text.
    line: "flex h-5 items-center",
    // Focused: the halo 8px around, under a white field with an accent outline.
    focus: "relative isolate block shrink-0",
    halo: "skeleton-pixels pointer-events-none absolute -inset-2 -z-10",
    field: "absolute inset-0 rounded-xs border border-accent-bold-default bg-surface-neutral",
  },
  variants: {
    shape: {
      rect: { block: "rounded-sm" },
      circle: { block: "rounded-full" },
      text: { block: "h-3 w-full rounded-xs" },
    },
  },
  defaultVariants: { shape: "rect" },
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
  /** The field being filled in now: an accent outline in a halo of accent pixels that twinkle. A rect only. */
  focused?: boolean;
  /** With children: the skeleton takes their size while true, and shows them once false. */
  loading?: boolean;
  children?: ReactNode;
  className?: string;
};

export function Skeleton({ shape = "rect", width, height, size = 32, lines = 1, focused, loading = true, children, className }: SkeletonProps) {
  const s = skeletonStyles({ shape });
  if (focused) {
    return (
      <span aria-hidden className={s.focus({ className })} style={{ width: px(width) ?? "100%", height: px(height) ?? "32px" }}>
        <span className={s.halo()} />
        <span className={s.field()} />
      </span>
    );
  }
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
