"use client";

// Skeleton: where content is still loading, a block in its shape, so the page keeps its layout and
// nothing jumps when the content comes in. A muted fill that pulses gently; still with reduced motion.
//
//   <Skeleton width={120} height={20} />            a block, like a button or a figure
//   <Skeleton shape="circle" size={32} />           an avatar
//   <Skeleton shape="text" lines={3} />             a paragraph: 12px bars on 20px lines, the last shorter
//   <Skeleton loading={!data}><Badge>…</Badge></Skeleton>   takes the content's own size, then shows it
//   <Skeleton variant="pixels" shape="text" lines={2} />   any shape, as a wall of accent pixels that blink
//   <Skeleton variant="pixels" fade height={120} />        the outer edges fade a little into the page
//
// The blocks are hidden from screen readers. Set aria-busy on the region that's loading.

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
    // Solid, the default: the muted fill that pulses. Pixels: a wall of accent pixels that blink.
    variant: {
      solid: { block: "bg-neutral-muted-default motion-safe:animate-pulse" },
      pixels: { block: "relative" },
    },
  },
  // Pixels are square: no corners in any shape; a circle is drawn by which pixels it holds.
  compoundVariants: [{ variant: "pixels", class: { block: "rounded-none" } }],
  defaultVariants: { shape: "rect", variant: "solid" },
});

type Size = number | string;
const px = (value: Size | undefined) => (typeof value === "number" ? `${value}px` : value);

// A pixel is 2px square, 1px from the next: a new one every 3px. A 12px text bar holds four rows.
const PIXEL = 2;
const GAP = 1;
const STEP = PIXEL + GAP;

// The accent shades a pixel blinks between, lightest to darkest.
const SHADES = ["normal", "bold", "bolder", "prominent"].map((s) => `var(--border-color-accent-${s}-default)`);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// How many states a pixel snaps through in one cycle.
const STATES = 4;

type Pixel = { x: number; y: number; duration: number; delay: number; shades: string[]; opacities: number[] };

// Only whole pixels: as many as fit the block, the grid centered in it. In a circle, only the pixels
// that sit inside it. Every pixel stays its full size and, like a real one, snaps from state to state
// with no fade: four random accent shades and opacities, on its own clock, so the wall flickers and
// never moves as one. Now and then a state flares to full opacity.
function layout(width: number, height: number, round: boolean): Pixel[] {
  const cols = Math.floor((width + GAP) / STEP);
  const rows = Math.floor((height + GAP) / STEP);
  const left = Math.floor((width - (cols * STEP - GAP)) / 2);
  const top = Math.floor((height - (rows * STEP - GAP)) / 2);
  const r = Math.min(width, height) / 2;
  const pixels: Pixel[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = left + col * STEP;
      const y = top + row * STEP;
      if (round && Math.hypot(x + PIXEL / 2 - width / 2, y + PIXEL / 2 - height / 2) > r - PIXEL / 2) continue;
      // A cycle of 3.2 to 8.8s: each state holds 0.8 to 2.2s before the next.
      const duration = 3.2 + Math.random() * 5.6;
      pixels.push({
        x,
        y,
        duration,
        delay: -Math.random() * duration,
        shades: Array.from({ length: STATES }, () => pick(SHADES)),
        opacities: Array.from({ length: STATES }, () => (Math.random() > 0.94 ? 1 : 0.15 + Math.random() * 0.65)),
      });
    }
  }
  return pixels;
}

// Fills its parent: measures it, then draws the pixels that fit.
function PixelWall({ round }: { round: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  const pixels = useMemo(() => (box ? layout(box.w, box.h, round) : []), [box, round]);
  return (
    <svg
      ref={ref}
      aria-hidden
      className="absolute inset-0 size-full"
      // Visible even where the skeleton hides the content it wraps.
      style={{ visibility: "visible" }}
    >
      {pixels.map((p, i) => (
        <rect
          key={i}
          className="skeleton-pixel"
          x={p.x}
          y={p.y}
          width={PIXEL}
          height={PIXEL}
          style={
            {
              animationDuration: `${p.duration.toFixed(2)}s`,
              animationDelay: `${p.delay.toFixed(2)}s`,
              ...Object.fromEntries(
                p.shades.flatMap((shade, n) => [
                  [`--pixel-shade-${n + 1}`, shade],
                  [`--pixel-opacity-${n + 1}`, p.opacities[n].toFixed(2)],
                ]),
              ),
            } as CSSProperties
          }
        />
      ))}
    </svg>
  );
}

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
  /** Pixels only: fades the outer edges a little, so the wall melts into the page. Off by default; solid ignores it. */
  fade?: boolean;
  children?: ReactNode;
  className?: string;
};

export function Skeleton({ shape = "rect", variant, width, height, size = 32, lines = 1, loading = true, fade = false, children, className: outer }: SkeletonProps) {
  const s = skeletonStyles({ shape, variant });
  const wall = variant === "pixels" ? <PixelWall round={shape === "circle"} /> : null;
  // Pixels only. The fade sits on the outermost element, so a paragraph fades as one block, not line by line.
  const className = fade && variant === "pixels" ? `skeleton-fade ${outer ?? ""}` : outer;
  // Around content: its own size, the content hidden inside until it has loaded.
  if (children != null) {
    if (!loading) return <>{children}</>;
    return (
      <span aria-hidden className={s.block({ className: `w-fit [&>*]:invisible ${className ?? ""}` })}>
        {children}
        {wall}
      </span>
    );
  }
  if (shape === "text") {
    return (
      <span aria-hidden className={s.lines({ className })} style={{ width: px(width) }}>
        {Array.from({ length: Math.max(1, lines) }, (_, i) => (
          <span key={i} className={s.line()}>
            <span className={s.block()} style={lines > 1 && i === lines - 1 ? { width: "60%" } : undefined}>
              {wall}
            </span>
          </span>
        ))}
      </span>
    );
  }
  const style: CSSProperties =
    shape === "circle" ? { width: px(size), height: px(size) } : { width: px(width) ?? "100%", height: px(height) ?? "20px" };
  return (
    <span aria-hidden className={s.block({ className })} style={style}>
      {wall}
    </span>
  );
}
