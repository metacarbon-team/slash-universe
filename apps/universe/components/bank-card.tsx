// Slash's bank cards, as the card lab models them: two designs, each in gold, silver and black.
//
// Slash: the engraved lines. Gold and silver are metal under a matte powder coat, and the lines, the
// wordmark and VISA cut through it to bare, polished metal; black is plastic, with the lines in gray.
// It's drawn here from vectors (see bank-card-art.ts), in the card lab's colors, lit flat.
//
// Global: the globe art from Figma, printed on the metal, with VISA Platinum. Its art is raster, the
// card lab's own (showcase/assets/cards), with the vector chip laid over the art's chip placeholder.
//
// Every card is CR80, 85.6 × 53.98 mm, drawn in a 280 × 178 space: the card fills its box's width.

import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import backBlack from "@/showcase/assets/cards/back-black.jpg";
import backGold from "@/showcase/assets/cards/back-gold.jpg";
import backSilver from "@/showcase/assets/cards/back-silver.jpg";
import globalBlack from "@/showcase/assets/cards/platinum-black.jpg";
import globalGold from "@/showcase/assets/cards/platinum-gold.jpg";
import globalSilver from "@/showcase/assets/cards/platinum-silver.jpg";
import { CARD_PATHS as P } from "./bank-card-art";

export type CardDesign = "slash" | "global";
export type CardMaterial = "gold" | "silver" | "black";
export type CardSide = "front" | "back";

export const CARD_DESIGNS: { id: CardDesign; name: string; network: string; description: string }[] = [
  {
    id: "slash",
    name: "Slash",
    network: "VISA Business",
    description: "Engraved lines that run off the card’s edges. The lines, wordmark and VISA cut through the coat to bare metal.",
  },
  {
    id: "global",
    name: "Global",
    network: "VISA Platinum",
    description: "A dotted globe under an orbit, printed on the metal, with the wordmark and VISA in white.",
  },
];

export type CardFinish = {
  id: CardMaterial;
  name: string;
  /** What the card is made of. */
  stock: string;
  /** The coat (or the plastic, for black): the card's own color. */
  coat: string;
  /** Bare metal where the Slash design's lines cut through the coat. */
  lines: string;
  chip: string;
  /** The back's printed text and contactless mark. */
  ink: string;
};

/** The card lab's colors for each material (showcase/assets/metal.js). */
export const CARD_FINISHES: CardFinish[] = [
  { id: "gold", name: "Gold", stock: "Metal, matte gold coat", coat: "#D4AD6E", lines: "#F6D9A2", chip: "#E6CB92", ink: "#2C2822" },
  { id: "silver", name: "Silver", stock: "Metal, matte silver coat", coat: "#BCBEC2", lines: "#F4F5F8", chip: "#D6D6D6", ink: "#2A2A2C" },
  { id: "black", name: "Black", stock: "Plastic", coat: "#000000", lines: "#8F8F8F", chip: "#8F8F8F", ink: "#8F8F8F" },
];

/** The card's size: CR80, in mm, and in the space it's drawn in. */
export const CARD_SIZE = { mm: [85.6, 53.98], radiusMm: 3.18, width: 280, height: 178 } as const;

const W = CARD_SIZE.width;
const H = CARD_SIZE.height;
const R = 10;
const OUTLINE = `M${R} 0H${W - R}A${R} ${R} 0 0 1 ${W} ${R}V${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}H${R}A${R} ${R} 0 0 1 0 ${H - R}V${R}A${R} ${R} 0 0 1 ${R} 0Z`;
/** The card's corners, as a box's border radius (3.18 mm across 85.6 × 53.98). */
export const CARD_RADIUS = "3.71% / 5.89%";

const finishOf = (m: CardMaterial) => CARD_FINISHES.find((f) => f.id === m)!;

const GLOBAL: Record<CardMaterial, StaticImageData> = { gold: globalGold, silver: globalSilver, black: globalBlack };
const GLOBAL_BACK: Record<CardMaterial, StaticImageData> = { gold: backGold, silver: backSilver, black: backBlack };

/** The mock cardholder the backs show. */
const HOLDER = { number: "1122 3344 5566 7788", expiry: "07/28", cvv: "459", name: "Bessie Cooper" };

export type BankCardProps = {
  design: CardDesign;
  material: CardMaterial;
  side?: CardSide;
  className?: string;
  style?: CSSProperties;
  /** The width the card is shown at, for the Global design's art (an `<img sizes>`). */
  sizes?: string;
};

export function BankCard({ design, material, side = "front", className, style, sizes = "(min-width: 768px) 33vw, 100vw" }: BankCardProps) {
  const label = `${design === "slash" ? "Slash" : "Global"} card in ${material}, ${side}`;
  const box: CSSProperties = { aspectRatio: `${W} / ${H}`, borderRadius: CARD_RADIUS, ...style };
  if (design === "global") {
    return (
      <div role="img" aria-label={label} className={`relative overflow-hidden ${className ?? ""}`} style={box}>
        <Image
          src={side === "front" ? GLOBAL[material] : GLOBAL_BACK[material]}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
          draggable={false}
        />
        {side === "front" ? (
          // Over the art's chip placeholder (114, 222, 127 × 98 in its 1018 × 642 frame)
          <svg viewBox="0 0 34 26" aria-hidden className="absolute" style={{ left: "11.2%", top: "34.58%", width: "12.48%", height: "15.27%" }}>
            <Chip material={material === "gold" ? "gold" : "silver"} id={`bc-g-${material}`} />
          </svg>
        ) : null}
      </div>
    );
  }
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} className={className} style={{ ...box, borderRadius: undefined, display: "block" }}>
      {side === "front" ? <SlashFront material={material} /> : <SlashBack material={material} />}
    </svg>
  );
}

/** The light over the card: a soft sheen from the top left, and its edges a touch darker. */
function Light({ id, material, flip = false }: { id: string; material: CardMaterial; flip?: boolean }) {
  const black = material === "black";
  return (
    <>
      <defs>
        <radialGradient id={`${id}-hi`} cx={flip ? 0.7 : 0.3} cy="0.2" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={black ? 0.14 : 0.32} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-edge`} cx="0.5" cy="0.45" r="0.8">
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity={black ? 0 : 0.14} />
        </radialGradient>
      </defs>
      <path d={OUTLINE} fill={`url(#${id}-hi)`} />
      <path d={OUTLINE} fill={`url(#${id}-edge)`} />
    </>
  );
}

function Chip({ material, id }: { material: "gold" | "silver" | CardMaterial; id: string }) {
  const f = finishOf(material);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-chip`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
        <clipPath id={`${id}-chipclip`}>
          <path d={P.chipBody} />
        </clipPath>
      </defs>
      <path d={P.chipBody} fill={f.chip} />
      <path d={P.chipBody} fill={`url(#${id}-chip)`} />
      <g clipPath={`url(#${id}-chipclip)`}>
        <path d={P.chipLines} fill="#000000" fillOpacity={0.34} />
      </g>
      <path d={P.chipBody} fill="none" stroke="#000000" strokeOpacity={0.28} strokeWidth={0.5} />
    </>
  );
}

function SlashFront({ material }: { material: CardMaterial }) {
  const f = finishOf(material);
  const id = `bc-s-${material}-front`;
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={OUTLINE} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <path d={OUTLINE} fill={f.coat} />
        <path d={P.wave} fill="none" stroke={f.lines} strokeWidth={1.9} />
        <g transform="translate(14 13)" fill={f.lines}>
          <path d={P.logo} />
        </g>
        <g transform="translate(213 137)" fill={f.lines}>
          <path d={P.visa} />
          <path d={P.business} />
        </g>
        <g transform="translate(38 66)">
          <Chip material={material} id={id} />
        </g>
        <Light id={id} material={material} />
      </g>
    </>
  );
}

// The back's type: Inter 500, in the card lab's places (its 2048-wide map, over 7.31)
const text = (size: number): CSSProperties => ({
  fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  fontWeight: 500,
  fontSize: size,
  fontVariantNumeric: "tabular-nums",
});

function SlashBack({ material }: { material: CardMaterial }) {
  const f = finishOf(material);
  const id = `bc-s-${material}-back`;
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={OUTLINE} />
        </clipPath>
        <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A1A1C" />
          <stop offset="0.5" stopColor="#050505" />
          <stop offset="1" stopColor="#111113" />
        </linearGradient>
        <linearGradient id={`${id}-holo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6E8EE" />
          <stop offset="0.4" stopColor="#B8BABF" />
          <stop offset="0.7" stopColor="#D9D3E6" />
          <stop offset="1" stopColor="#9EA2AA" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <path d={OUTLINE} fill={f.coat} />
        <rect x="0" y="14.49" width={W} height="27.21" fill={`url(#${id}-stripe)`} />
        <g fill={f.ink}>
          <text x="12.44" y="67.27" style={{ ...text(19.56), letterSpacing: 0.2 }} textLength="213.06" lengthAdjust="spacingAndGlyphs">
            {HOLDER.number}
          </text>
          <text x="20.37" y="78.07" style={text(6.39)}>
            EXP
          </text>
          <text x="36.78" y="89.42" style={text(16.55)}>
            {HOLDER.expiry}
          </text>
          <text x="107.73" y="78.61" style={text(6.39)}>
            CVV
          </text>
          <text x="130.57" y="89.42" style={text(16.55)}>
            {HOLDER.cvv}
          </text>
          <text x="10.66" y="154.22" style={text(13.16)}>
            {HOLDER.name.toUpperCase()}
          </text>
          <path d={P.contactless} fillRule="evenodd" />
        </g>
        <path d={P.dove} fill={`url(#${id}-holo)`} fillRule="evenodd" />
        <Light id={id} material={material} flip />
      </g>
    </>
  );
}
