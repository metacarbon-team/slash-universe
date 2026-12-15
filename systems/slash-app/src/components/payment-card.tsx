"use client";

// PaymentCard: a Slash card as it looks, flat, for showing which card something is about or what a
// form will make, like a new virtual card. Slash's virtual card with its golden spiral, or a metal
// physical card in silver, gold or black, with the chip, the wordmark and Visa where they sit on the
// card. It keeps the card's 280:178 shape at any size.
//
//   <PaymentCard />
//   <PaymentCard material="black" size="lg" />
//   <PaymentCard className="w-full" />   // fills its column

import { useId } from "react";
import { tv, type VariantProps } from "../lib/tv";
import * as PATHS from "./payment-card-paths";

export const paymentCardStyles = tv({
  base: "block aspect-[280/178] shrink-0 rounded-[3.57%/5.62%] shadow-md select-none",
  variants: {
    size: {
      sm: "w-52",
      md: "w-70",
      lg: "w-90",
    },
  },
  defaultVariants: { size: "md" },
});

type Stop = [number, string, number?];
type Material = {
  base: Stop[];
  edge: { stops: Stop[]; opacity: number };
  soft?: { stops: Stop[]; opacity: number };
  hi: { stops: Stop[]; opacity: number };
  border: [string, number];
  wave?: { dark: [string, number]; light: [string, number] };
  ink: [string, number];
  inkLight: [string, number];
  chip: Stop[];
  virtual?: boolean;
};

// The Figma fills of physical-card-expanded and the virtual Card, as the brand kit's Card lab draws them.
const CHIPS: Record<"gold" | "silver" | "warm" | "graphite", Stop[]> = {
  gold: [[0.1, "#cbad6f"], [0.25, "#eedaa9"], [0.42, "#d3b77c"], [0.72, "#f3dca4"], [1, "#d6bc7e"]],
  silver: [[0.1, "#a9a9a9"], [0.25, "#ececec"], [0.42, "#bdbdbd"], [0.72, "#f2f2f2"], [1, "#c4c4c4"]],
  // The virtual card's warm gray, a step darker than the card so the chip reads on it.
  warm: [[0.1, "#a9a294"], [0.25, "#e6e1d6"], [0.42, "#bab3a4"], [0.72, "#ece7dc"], [1, "#b3ac9d"]],
  graphite: [[0.1, "#5a5a5a"], [0.25, "#9a9a9a"], [0.42, "#6b6b6b"], [0.72, "#a6a6a6"], [1, "#717171"]],
};

const MATERIALS: Record<PaymentCardMaterial, Material> = {
  virtual: {
    base: [[0, "#f4f3f1"], [0.55, "#d9d6ce"], [1, "#958f82"]],
    edge: { stops: [[0, "#999083", 0], [1, "#6d685f", 1]], opacity: 0.25 },
    hi: { stops: [[0, "#ffffff", 1], [1, "#fff3d5", 0]], opacity: 0.85 },
    border: ["#4b3a1c", 0.15],
    ink: ["#7d776b", 0.85],
    inkLight: ["#ffffff", 0.6],
    chip: CHIPS.warm,
    virtual: true,
  },
  silver: {
    base: [[0, "#efefef"], [0.43, "#cecece"], [0.98, "#a6a6a6"]],
    edge: { stops: [[0, "#838b99", 0], [1, "#707070", 1]], opacity: 0.12 },
    hi: { stops: [[0, "#f3f3f3", 1], [1, "#bac4d6", 0]], opacity: 0.8 },
    border: ["#4b3a1c", 0.15],
    wave: { dark: ["#5e5e5e", 0.4], light: ["#ffffff", 0.7] },
    ink: ["#3a3a3a", 0.5],
    inkLight: ["#ffffff", 0.55],
    chip: CHIPS.silver,
  },
  gold: {
    base: [[0, "#d5be94"], [0.76, "#d6be92"], [1, "#b6a088"]],
    edge: { stops: [[0.25, "#916f38", 0], [1, "#735b33", 1]], opacity: 0.4 },
    soft: { stops: [[0, "#f4eee1", 1], [0.46, "#e3d6bc", 1], [0.98, "#cab48d", 1]], opacity: 0.3 },
    hi: { stops: [[0, "#fff2cf", 1], [1, "#ffe978", 0]], opacity: 0.8 },
    border: ["#4b3a1c", 0.18],
    wave: { dark: ["#6f5f3a", 0.38], light: ["#fff6dc", 0.55] },
    ink: ["#3b3122", 0.5],
    inkLight: ["#fff4d6", 0.45],
    chip: CHIPS.gold,
  },
  black: {
    base: [[0, "#484848"], [1, "#222222"]],
    edge: { stops: [[0, "#272727", 0], [1, "#181818", 1]], opacity: 0.6 },
    hi: { stops: [[0, "#afafaf", 1], [1, "#5c5951", 0]], opacity: 0.2 },
    border: ["#ffffff", 0.14],
    wave: { dark: ["#000000", 0.55], light: ["#ffffff", 0.13] },
    ink: ["#d9d9d9", 0.55],
    inkLight: ["#000000", 0.5],
    chip: CHIPS.graphite,
  },
};

const NAMES: Record<PaymentCardMaterial, string> = {
  virtual: "Virtual card",
  silver: "Silver card",
  gold: "Gold card",
  black: "Black card",
};

const W = 280;
const H = 178;
const R = 10;
const OUTLINE = `M${R} 0H${W - R}A${R} ${R} 0 0 1 ${W} ${R}V${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}H${R}A${R} ${R} 0 0 1 0 ${H - R}V${R}A${R} ${R} 0 0 1 ${R} 0Z`;

const stops = (list: Stop[]) => list.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);

export type PaymentCardMaterial = "virtual" | "silver" | "gold" | "black";

export type PaymentCardProps = VariantProps<typeof paymentCardStyles> & {
  /** Virtual, the default: Slash's virtual card. Silver, gold or black: a metal physical card. */
  material?: PaymentCardMaterial;
  /** Its accessible name. Defaults to the material's, like "Virtual card". */
  label?: string;
  className?: string;
};

/** A Slash card, flat, at 208, 280 or 360px wide, or as wide as `className` makes it. */
export function PaymentCard({ material = "virtual", size, label, className }: PaymentCardProps) {
  const m = MATERIALS[material];
  const id = useId().replace(/:/g, "");
  const url = (name: string) => `url(#${id}${name})`;
  const emboss = (d: string, dy: number) => (
    <>
      <path d={d} transform={`translate(0 ${dy})`} fill={m.inkLight[0]} fillOpacity={m.inkLight[1]} />
      <path d={d} fill={m.ink[0]} fillOpacity={m.ink[1]} />
    </>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label ?? NAMES[material]} className={paymentCardStyles({ size, className })}>
      <defs>
        <radialGradient id={`${id}b`} cx=".42" cy=".36" r=".9">{stops(m.base)}</radialGradient>
        {m.soft ? <radialGradient id={`${id}s`} cx=".5" cy=".4" r=".75">{stops(m.soft.stops)}</radialGradient> : null}
        <radialGradient id={`${id}e`} cx=".46" cy=".42" r=".78">{stops(m.edge.stops)}</radialGradient>
        <radialGradient id={`${id}h`} cx=".3" cy=".18" r=".62">{stops(m.hi.stops)}</radialGradient>
        <linearGradient id={`${id}ch`} x1="0" y1="0" x2="1" y2="1">{stops(m.chip)}</linearGradient>
        <linearGradient id={`${id}sp`} x1="0" y1="0" x2="1" y2="1">{stops([[0, "#bdb7aa"], [0.5, "#6d685f"], [1, "#32312c"]])}</linearGradient>
        <clipPath id={`${id}clip`}><path d={OUTLINE} /></clipPath>
      </defs>
      <g clipPath={url("clip")}>
        {/* The material: a base, a soft sheen on gold, darker edges and a highlight up left. */}
        <path d={OUTLINE} fill={url("b")} />
        {m.soft ? <path d={OUTLINE} fill={url("s")} opacity={m.soft.opacity} /> : null}
        <path d={OUTLINE} fill={url("e")} opacity={m.edge.opacity} />
        <path d={OUTLINE} fill={url("h")} opacity={m.hi.opacity} />

        {/* The virtual card's golden spiral on its grid; a metal card's engraved wave. */}
        {m.virtual ? (
          <>
            <path d={PATHS.spiralGrid} transform="translate(169 -8.5)" stroke="#4b3a1c" strokeOpacity=".28" strokeWidth=".7" strokeDasharray="3 3" fill="none" />
            <path d={PATHS.spiral} transform="translate(2.99 3.69)" fill={url("sp")} opacity=".55" />
          </>
        ) : m.wave ? (
          <>
            <path d={PATHS.wave} transform="translate(0 .9)" fill="none" stroke={m.wave.light[0]} strokeOpacity={m.wave.light[1]} strokeWidth="1.6" />
            <path d={PATHS.wave} fill="none" stroke={m.wave.dark[0]} strokeOpacity={m.wave.dark[1]} strokeWidth="1.8" />
          </>
        ) : null}

        {/* The chip: a metal body, its contact pads parted by hairlines around a rounded center pad. */}
        <g transform="translate(38 66)">
          <rect width="34" height="26" rx="4.5" fill={url("ch")} />
          <g fill="none" stroke="#000" strokeOpacity=".28" strokeWidth=".6" strokeLinecap="round">
            <path d="M0 9h11.5M0 17h11.5M22.5 9H34M22.5 17H34M17 0v6.5M17 19.5V26" />
            <rect x="11.5" y="6.5" width="11" height="13" rx="3" />
          </g>
          <rect x=".5" y=".5" width="33" height="25" rx="4" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".6" />
          <rect width="34" height="26" rx="4.5" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth=".6" />
        </g>

        <g transform="translate(14 13)">{emboss(PATHS.logo, 0.6)}</g>
        <g transform={`translate(213 ${m.virtual ? 147 : 137})`}>
          {emboss(PATHS.visa, 0.5)}
          {m.virtual ? null : emboss(PATHS.business, 0.5)}
        </g>
        {m.virtual ? (
          <text x="15" y="163" fontFamily="var(--font-mono), ui-monospace, monospace" fontSize="8.5" letterSpacing="1.2" fill={m.ink[0]} fillOpacity=".9">
            VIRTUAL
          </text>
        ) : null}

        <path d={OUTLINE} fill="none" stroke={m.border[0]} strokeOpacity={m.border[1]} strokeWidth="1" />
      </g>
    </svg>
  );
}
