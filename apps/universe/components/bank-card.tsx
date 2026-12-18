// Slash's bank cards: two physical designs, Slash and Global, each in gold, silver and black, and the
// virtual card.
//
// Slash and the virtual card are drawn from vectors (see bank-card-art.ts), with the gradients of the
// Figma "Cards" file's fills (physical-card-expanded and the virtual Card): a base, a soft wash, a
// darker edge and a highlight, each radial. The wordmark and VISA are embossed, the lines engraved.
// The backs follow the card lab's layout: stripe, number, expiry, CVV, contactless, dove and name.
//
// Global: the globe art from Figma, printed on the metal, with VISA Platinum. Its art is raster, the
// card lab's own (showcase/assets/cards), with the vector chip laid over the art's chip placeholder.
//
// Every card is CR80, 85.6 × 53.98 mm, as the card lab models it, drawn 280 wide (280 × 176.57): the card
// fills its box's width. The Figma art is drawn in a 280 × 178 frame, so it's scaled to the card's height,
// where it lands on the card lab's surface maps. The backs are placed in the card lab's space directly.

import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import backBlack from "@/showcase/assets/cards/back-black.jpg";
import backGold from "@/showcase/assets/cards/back-gold.jpg";
import backSilver from "@/showcase/assets/cards/back-silver.jpg";
import globalBlack from "@/showcase/assets/cards/platinum-black.jpg";
import globalGold from "@/showcase/assets/cards/platinum-gold.jpg";
import globalSilver from "@/showcase/assets/cards/platinum-silver.jpg";
import { CARD_PATHS as P } from "./bank-card-art";

export type CardDesign = "slash" | "global" | "virtual";
export type CardMaterial = "gold" | "silver" | "black";
export type CardSide = "front" | "back";

export const CARD_DESIGNS: { id: CardDesign; name: string; network: string; description: string }[] = [
  {
    id: "slash",
    name: "Slash",
    network: "VISA Business",
    description: "Engraved lines that run off the card’s edges, with the wordmark and VISA embossed.",
  },
  {
    id: "global",
    name: "Global",
    network: "VISA Platinum",
    description: "A dotted globe under an orbit, printed on the metal, with the wordmark and VISA in white.",
  },
  {
    id: "virtual",
    name: "Virtual",
    network: "VISA",
    description: "The card that lives in the app and in wallets: pearl, with a golden spiral over its golden rectangles.",
  },
];

/** A gradient stop: offset, color, opacity. */
type Stop = readonly [number, string, number?];
type Layer = { stops: readonly Stop[]; opacity: number };

export type CardFinish = {
  id: CardMaterial | "virtual";
  name: string;
  /** What the card is made of. */
  stock: string;
  /** The card's color, a radial gradient from its lit center out. */
  base: readonly Stop[];
  /** A soft wash over the base (gold only). */
  soft?: Layer;
  /** The edges, a touch darker. */
  edge: Layer;
  /** The highlight, from the top left. */
  hi: Layer;
  border: readonly [string, number];
  /** The engraved lines: a light bevel under a dark cut. */
  waveDark?: readonly [string, number];
  waveLight?: readonly [string, number];
  /** The embossed wordmark and VISA, and the back's print: ink, with a light offset under it. */
  ink: readonly [string, number];
  inkLight: readonly [string, number];
  chip: ChipKind;
  /** The magnetic stripe on the back, tinted to the card (Figma's card backs). */
  stripe?: string;
};

type ChipKind = "gold" | "silver" | "graphite";

/** The Figma "Cards" file's fills for each finish. */
export const CARD_FINISHES: CardFinish[] = [
  {
    id: "gold",
    name: "Gold",
    stock: "Metal, matte gold coat",
    base: [
      [0, "#D5BE94"],
      [0.76, "#D6BE92"],
      [1, "#B6A088"],
    ],
    soft: {
      stops: [
        [0, "#F4EEE1"],
        [0.46, "#E3D6BC"],
        [0.98, "#CAB48D"],
      ],
      opacity: 0.3,
    },
    edge: {
      stops: [
        [0.25, "#916F38", 0],
        [1, "#735B33", 1],
      ],
      opacity: 0.4,
    },
    hi: {
      stops: [
        [0, "#FFF2CF", 1],
        [1, "#FFE978", 0],
      ],
      opacity: 0.8,
    },
    border: ["#4B3A1C", 0.18],
    waveDark: ["#6F5F3A", 0.38],
    waveLight: ["#FFF6DC", 0.55],
    ink: ["#3B3122", 0.5],
    inkLight: ["#FFF4D6", 0.45],
    chip: "gold",
    stripe: "#998763",
  },
  {
    id: "silver",
    name: "Silver",
    stock: "Metal, matte silver coat",
    base: [
      [0, "#EFEFEF"],
      [0.43, "#CECECE"],
      [0.98, "#A6A6A6"],
    ],
    edge: {
      stops: [
        [0, "#838B99", 0],
        [1, "#707070", 1],
      ],
      opacity: 0.12,
    },
    hi: {
      stops: [
        [0, "#F3F3F3", 1],
        [1, "#BAC4D6", 0],
      ],
      opacity: 0.8,
    },
    border: ["#4B3A1C", 0.15],
    waveDark: ["#5E5E5E", 0.4],
    waveLight: ["#FFFFFF", 0.7],
    ink: ["#3A3A3A", 0.5],
    inkLight: ["#FFFFFF", 0.55],
    chip: "silver",
    stripe: "#7E7E7E",
  },
  {
    id: "black",
    name: "Black",
    stock: "Plastic",
    base: [
      [0, "#484848"],
      [1, "#222222"],
    ],
    edge: {
      stops: [
        [0, "#272727", 0],
        [1, "#181818", 1],
      ],
      opacity: 0.6,
    },
    hi: {
      stops: [
        [0, "#AFAFAF", 1],
        [1, "#5C5951", 0],
      ],
      opacity: 0.2,
    },
    border: ["#FFFFFF", 0.14],
    waveDark: ["#000000", 0.55],
    waveLight: ["#FFFFFF", 0.13],
    ink: ["#D9D9D9", 0.55],
    inkLight: ["#000000", 0.5],
    chip: "graphite",
    stripe: "#242426",
  },
  {
    id: "virtual",
    name: "Virtual",
    stock: "In the app and in wallets",
    base: [
      [0, "#F4F3F1"],
      [0.55, "#D9D6CE"],
      [1, "#958F82"],
    ],
    edge: {
      stops: [
        [0, "#999083", 0],
        [1, "#6D685F", 1],
      ],
      opacity: 0.25,
    },
    hi: {
      stops: [
        [0, "#FFFFFF", 1],
        [1, "#FFF3D5", 0],
      ],
      opacity: 0.85,
    },
    border: ["#4B3A1C", 0.15],
    ink: ["#7D776B", 0.85],
    inkLight: ["#FFFFFF", 0.6],
    chip: "silver",
  },
];

const CHIPS: Record<ChipKind, readonly Stop[]> = {
  gold: [
    [0.1, "#CBAD6F"],
    [0.25, "#EEDAA9"],
    [0.42, "#D3B77C"],
    [0.72, "#F3DCA4"],
    [1, "#D6BC7E"],
  ],
  silver: [
    [0.1, "#A9A9A9"],
    [0.25, "#ECECEC"],
    [0.42, "#BDBDBD"],
    [0.72, "#F2F2F2"],
    [1, "#C4C4C4"],
  ],
  graphite: [
    [0.1, "#5A5A5A"],
    [0.25, "#9A9A9A"],
    [0.42, "#6B6B6B"],
    [0.72, "#A6A6A6"],
    [1, "#717171"],
  ],
};

/** The virtual card's spiral, dark at its outer end. */
const SPIRAL: readonly Stop[] = [
  [0, "#BDB7AA"],
  [0.5, "#6D685F"],
  [1, "#32312C"],
];

/** A finish's base, as CSS, for a swatch. */
export const finishCss = (f: CardFinish) => `radial-gradient(90% 90% at 42% 36%, ${f.base.map(([o, c]) => `${c} ${o * 100}%`).join(", ")})`;

/** The card's size: CR80, in mm, and in the space it's drawn in. */
export const CARD_SIZE = { mm: [85.6, 53.98], radiusMm: 3.18, width: 280, height: (280 * 53.98) / 85.6 } as const;

const W = CARD_SIZE.width;
const H = CARD_SIZE.height;
const R = (280 * 3.18) / 85.6;
/** Figma's 280 × 178 frame, to the card's height. */
const FIGMA = `scale(1 ${H / 178})`;
const OUTLINE = `M${R} 0H${W - R}A${R} ${R} 0 0 1 ${W} ${R}V${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}H${R}A${R} ${R} 0 0 1 0 ${H - R}V${R}A${R} ${R} 0 0 1 ${R} 0Z`;
/** The card's corners, as a box's border radius (3.18 mm across 85.6 × 53.98). */
export const CARD_RADIUS = "3.71% / 5.89%";

const finishOf = (id: CardFinish["id"]) => CARD_FINISHES.find((f) => f.id === id)!;

const GLOBAL: Record<CardMaterial, StaticImageData> = { gold: globalGold, silver: globalSilver, black: globalBlack };
const GLOBAL_BACK: Record<CardMaterial, StaticImageData> = { gold: backGold, silver: backSilver, black: backBlack };

/** The mock cardholder the backs show. */
const HOLDER = { number: "1122 3344 5566 7788", expiry: "07/28", cvv: "459", name: "Bessie Cooper" };

export type BankCardProps = {
  design: CardDesign;
  /** Gold, silver or black; the virtual card has one finish of its own. */
  material?: CardMaterial;
  /** The virtual card has a front only. */
  side?: CardSide;
  className?: string;
  style?: CSSProperties;
  /** The width the card is shown at, for the Global design's art (an `<img sizes>`). */
  sizes?: string;
};

export function BankCard({ design, material = "gold", side = "front", className, style, sizes = "(min-width: 768px) 33vw, 100vw" }: BankCardProps) {
  const name = CARD_DESIGNS.find((d) => d.id === design)!.name;
  const label = design === "virtual" ? "Virtual card" : `${name} card in ${material}, ${side}`;
  const box: CSSProperties = { aspectRatio: `${W} / ${H}`, borderRadius: CARD_RADIUS, ...style };
  if (design === "global") {
    return (
      <div role="img" aria-label={label} className={`relative overflow-hidden ${className ?? ""}`} style={box}>
        <Image src={side === "front" ? GLOBAL[material] : GLOBAL_BACK[material]} alt="" fill sizes={sizes} className="object-cover" draggable={false} />
        {side === "front" ? (
          // Over the art's chip placeholder (114, 222, 127 × 98 in its 1018 × 642 frame)
          <svg viewBox="0 0 34 26" aria-hidden className="absolute" style={{ left: "11.2%", top: "34.58%", width: "12.48%", height: "15.27%" }}>
            <Chip kind={material === "gold" ? "gold" : "silver"} id={`bc-g-${material}`} />
          </svg>
        ) : null}
      </div>
    );
  }
  const finish = finishOf(design === "virtual" ? "virtual" : material);
  const back = design === "slash" && side === "back";
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} className={className} style={{ ...box, display: "block" }}>
      {back ? <SlashBack f={finish} /> : <Front f={finish} />}
    </svg>
  );
}

const stops = (list: readonly Stop[]) => list.map(([o, c, a = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />);

/** The card's body: base, soft wash, edge and highlight, as the Figma fills layer them. */
function Body({ f, id, flip = false }: { f: CardFinish; id: string; flip?: boolean }) {
  const x = (v: number) => (flip ? 1 - v : v);
  return (
    <>
      <defs>
        <radialGradient id={`${id}-b`} cx={x(0.42)} cy="0.36" r="0.9">
          {stops(f.base)}
        </radialGradient>
        {f.soft ? (
          <radialGradient id={`${id}-s`} cx="0.5" cy="0.4" r="0.75">
            {stops(f.soft.stops)}
          </radialGradient>
        ) : null}
        <radialGradient id={`${id}-e`} cx={x(0.46)} cy="0.42" r="0.78">
          {stops(f.edge.stops)}
        </radialGradient>
        <radialGradient id={`${id}-h`} cx={x(0.3)} cy="0.18" r="0.62">
          {stops(f.hi.stops)}
        </radialGradient>
      </defs>
      <path d={OUTLINE} fill={`url(#${id}-b)`} />
      {f.soft ? <path d={OUTLINE} fill={`url(#${id}-s)`} opacity={f.soft.opacity} /> : null}
      <path d={OUTLINE} fill={`url(#${id}-e)`} opacity={f.edge.opacity} />
      <path d={OUTLINE} fill={`url(#${id}-h)`} opacity={f.hi.opacity} />
    </>
  );
}

/** Embossed: a light offset under the ink. `ink` overrides the ink's opacity, for print that must read. */
function Embossed({ f, x, y, offset = 0.6, ink, children }: { f: CardFinish; x: number; y: number; offset?: number; ink?: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* The bevel repeats the ink: hidden, so the text reads once */}
      <g transform={`translate(0 ${offset})`} fill={f.inkLight[0]} fillOpacity={f.inkLight[1]} aria-hidden>
        {children}
      </g>
      <g fill={f.ink[0]} fillOpacity={ink ?? f.ink[1]}>
        {children}
      </g>
    </g>
  );
}

function Chip({ kind, id }: { kind: ChipKind; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-chip`} x1="0" y1="0" x2="1" y2="1">
          {stops(CHIPS[kind])}
        </linearGradient>
        <clipPath id={`${id}-chipclip`}>
          <path d={P.chipBody} />
        </clipPath>
      </defs>
      <path d={P.chipBody} fill={`url(#${id}-chip)`} />
      <g clipPath={`url(#${id}-chipclip)`}>
        <path d={P.chipLines} fill="#000000" fillOpacity={0.38} />
      </g>
      <path d={P.chipBody} fill="none" stroke="#000000" strokeOpacity={0.25} strokeWidth={0.6} />
    </>
  );
}

function Front({ f }: { f: CardFinish }) {
  const id = `bc-${f.id}-front`;
  const virtual = f.id === "virtual";
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={OUTLINE} />
        </clipPath>
        <linearGradient id={`${id}-sp`} x1="0" y1="0" x2="1" y2="1">
          {stops(SPIRAL)}
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <Body f={f} id={id} />
        <g transform={FIGMA}>
          {virtual ? (
            <>
              <g transform="translate(169 -8.5)">
                <path d={P.spiralGrid} fill="none" stroke="#4B3A1C" strokeOpacity={0.28} strokeWidth={0.7} strokeDasharray="3 3" />
              </g>
              <g transform="translate(2.99 3.69)">
                <path d={P.spiral} fill={`url(#${id}-sp)`} opacity={0.55} />
              </g>
            </>
          ) : (
            <>
              {/* A light rim all round a dark cut, a little lower right, so the cut reads at every angle */}
              <path d={P.wave} transform="translate(0.3 0.5)" fill="none" stroke={f.waveLight![0]} strokeOpacity={f.waveLight![1]} strokeWidth={2.8} />
              <path d={P.wave} fill="none" stroke={f.waveDark![0]} strokeOpacity={f.waveDark![1]} strokeWidth={1.6} />
            </>
          )}
          <g transform="translate(38 66)">
            <Chip kind={f.chip} id={id} />
          </g>
          <Embossed f={f} x={14} y={13}>
            <path d={P.logo} />
          </Embossed>
          <Embossed f={f} x={213} y={virtual ? 147 : 137} offset={0.5}>
            <path d={P.visa} />
            {virtual ? null : <path d={P.business} />}
          </Embossed>
          {virtual ? (
            <text
              x="15"
              y="163"
              fill={f.ink[0]}
              fillOpacity={0.9}
              style={{ fontFamily: '"IBM Plex Mono", ui-monospace, monospace', fontSize: 8.5, letterSpacing: 1.2 }}
            >
              VIRTUAL
            </text>
          ) : null}
        </g>
        <path d={OUTLINE} fill="none" stroke={f.border[0]} strokeOpacity={f.border[1]} strokeWidth={1} />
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

function SlashBack({ f }: { f: CardFinish }) {
  const id = `bc-${f.id}-back`;
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={OUTLINE} />
        </clipPath>
        <linearGradient id={`${id}-stripe`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.12} />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.12} />
        </linearGradient>
        <linearGradient id={`${id}-holo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1F2F6" />
          <stop offset="0.35" stopColor="#B8BABF" />
          <stop offset="0.65" stopColor="#DCD5EA" />
          <stop offset="1" stopColor="#9EA2AA" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <Body f={f} id={id} flip />
        <g transform={`translate(280 0) scale(-1 1) ${FIGMA}`}>
          <path d={P.wave} transform="translate(0.3 0.5)" fill="none" stroke={f.waveLight![0]} strokeOpacity={f.waveLight![1]} strokeWidth={2.8} />
          <path d={P.wave} fill="none" stroke={f.waveDark![0]} strokeOpacity={f.waveDark![1]} strokeWidth={1.6} />
        </g>
        <rect x="0" y="14.49" width={W} height="27.21" fill={f.stripe} />
        <rect x="0" y="14.49" width={W} height="27.21" fill={`url(#${id}-stripe)`} />
        <Embossed f={f} x={0} y={0} offset={0.4} ink={0.85}>
          <text x="12.44" y="67.27" style={text(19.56)} textLength="213.06" lengthAdjust="spacingAndGlyphs">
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
        </Embossed>
        <path d={P.dove} fill={`url(#${id}-holo)`} fillRule="evenodd" />
        <path d={OUTLINE} fill="none" stroke={f.border[0]} strokeOpacity={f.border[1]} strokeWidth={1} />
      </g>
    </>
  );
}
