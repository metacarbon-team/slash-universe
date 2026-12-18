// The brand kit's Twin page: Twin, Slash's AI financial assistant, and its mark. The full-color mark
// and its key form, the one-color mark with downloads, how it's built, drawn to scale, and the colors
// its gold and its eyes are made of.
//
// Sources: the Brand Assets Figma file (page Twin, frame "Vector + noize") for the mark, its layers'
// colors and Figma's export of it; Marketing Website Graphics (page Twin) and slash.com/twin for the key.

import Image from "next/image";
import { LOGO_COLORS } from "@/components/slash-logo";
import { TWIN_EYES, TWIN_KEY_RADIUS, TWIN_SIZE, TwinMark, twinSvg } from "@/components/twin-mark";
import type { BrandColor } from "./brand";
import { Swatch } from "./color-page";
import { KitPage, KitSection } from "./kit-page";
import { FileDownload, SvgDownloads } from "./logo-downloads";
import twinMark from "./assets/twin-mark.png";

const BACKGROUNDS = [
  { id: "on-black", name: "On off-black", background: LOGO_COLORS.offBlack },
  { id: "on-white", name: "On white", background: LOGO_COLORS.white },
] as const;

/** Off-black on white, white on off-black and gold on off-black, as the Logo page has them. */
const COLORWAYS = [
  { id: "black-on-white", name: "Off-black on white", background: LOGO_COLORS.white, color: LOGO_COLORS.offBlack },
  { id: "white-on-black", name: "White on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white },
  { id: "gold-on-black", name: "Gold on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.gold },
] as const;

/** The key at the sizes it's used: the site's keyboard draws it 40 tall. */
const KEY_SIZES = [96, 40, 24];

/** The full-color mark, Figma's export, at a size in pixels; `rounded` gives it the key’s corners. */
function GoldMark({ size, rounded = false }: { size: number; rounded?: boolean }) {
  return (
    <Image
      src={twinMark}
      alt="Twin’s mark"
      width={size}
      height={size}
      style={{ width: size, height: size, borderRadius: rounded ? size * TWIN_KEY_RADIUS : 0 }}
    />
  );
}

/** The colors in the Figma frame: the base under the lights, the lights, and the eyes. */
const TWIN_COLORS: BrandColor[] = [
  {
    id: "bronze",
    name: "Bronze",
    hex: "#765F37",
    rgb: [118, 95, 55],
    role: "The base",
    description: "The square’s own fill, under the lights.",
  },
  {
    id: "gold-light",
    name: "Gold light",
    hex: "#F0DC88",
    rgb: [240, 220, 136],
    role: "The bright light",
    description: "The light that brightens the gold toward the lower right, added over the base.",
  },
  {
    id: "cream",
    name: "Cream",
    hex: "#FFE5C1",
    rgb: [255, 229, 193],
    role: "The soft light",
    description: "The pale light on the left, and the warm edge that lifts each eye off the gold.",
  },
  {
    id: "amber",
    name: "Amber",
    hex: "#C39044",
    rgb: [195, 144, 68],
    role: "The warm light",
    description: "The deeper gold down the left side, laid over the base in hard light.",
  },
  {
    id: "umber",
    name: "Umber",
    hex: "#271F17",
    rgb: [39, 31, 23],
    role: "The shadow",
    description: "The dark that falls in from the right edge, so the square reads as metal.",
  },
  {
    id: "eye",
    name: "Eye",
    hex: "#0B0C0E",
    rgb: [11, 12, 14],
    role: "The eyes",
    description: "The eyes’ fill: off-black, with a blue-grey sheen, #414E80, fading in from the top.",
  },
];

/** The mark's proportions, as shares of its side. */
const share = (n: number) => `${((n / TWIN_SIZE) * 100).toFixed(1)}%`;
const EYE = { x: 582, y: 521, width: 270.92, height: 1117.8, gap: 1307.98 - 852.92 };
const PROPORTIONS = [
  { name: "Eyes", value: `${share(EYE.width)} of the side wide, ${share(EYE.height)} tall` },
  { name: "Between the eyes", value: share(EYE.gap) },
  { name: "Sides", value: `${share(EYE.x)} on the left and right` },
  { name: "Top and bottom", value: `${share(EYE.y)} above and below` },
  { name: "Key corners", value: `${(TWIN_KEY_RADIUS * 100).toFixed(1)}% of the height` },
];

/** The mark drawn to scale, with guides at the eyes' edges. */
function Construction() {
  const lines = [EYE.x, EYE.x + EYE.width, EYE.x + EYE.width + EYE.gap, TWIN_SIZE - EYE.x];
  const rows = [EYE.y, EYE.y + EYE.height];
  const guide = { stroke: "rgb(255 255 255 / 0.45)", strokeWidth: 6, strokeDasharray: "24 18", vectorEffect: "non-scaling-stroke" } as const;
  return (
    <svg viewBox={`-240 -240 ${TWIN_SIZE + 480} ${TWIN_SIZE + 480}`} className="size-72" role="img" aria-label="Twin’s mark drawn to scale, with guides at its eyes">
      <rect width={TWIN_SIZE} height={TWIN_SIZE} fill="rgb(255 255 255 / 0.08)" stroke="rgb(255 255 255 / 0.6)" strokeWidth={4} vectorEffect="non-scaling-stroke" />
      {TWIN_EYES.map((d) => (
        <path key={d} d={d} fill="none" stroke="#FFFFFF" strokeWidth={6} vectorEffect="non-scaling-stroke" />
      ))}
      {lines.map((x) => (
        <line key={`x${x}`} x1={x} x2={x} y1={-160} y2={TWIN_SIZE + 160} {...guide} />
      ))}
      {rows.map((y) => (
        <line key={`y${y}`} y1={y} y2={y} x1={-160} x2={TWIN_SIZE + 160} {...guide} />
      ))}
    </svg>
  );
}

export function TwinPage() {
  return (
    <KitPage
      title="Twin"
      intro={
        <p>
          Twin is Slash’s AI financial assistant. Its mark is a gold square with two tall eyes: square, never a circle. Download it here rather than
          redrawing or recoloring it.
        </p>
      }
    >
      <KitSection title="Mark" description="Two off-black eyes on a lit, grained gold square. The mark to use wherever Twin appears in color.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BACKGROUNDS.map((bg) => (
            <figure key={bg.id} className="flex flex-col gap-2">
              <div className="flex aspect-4/3 items-center justify-center rounded-lg material-small" style={{ background: bg.background }}>
                <GoldMark size={112} />
              </div>
              <figcaption className="flex flex-col gap-1">
                <span className="text-label-13 text-secondary">{bg.name}</span>
                <div className="-ml-2 flex flex-wrap items-center gap-1">
                  <FileDownload href={twinMark.src} file="twin-mark.png" label="PNG, 1080px" />
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </KitSection>

      <KitSection
        title="Key"
        description="On slash.com/twin, Twin is a key on the keyboard: the same mark with its corners rounded by a tenth of its height. Use it where Twin sits like an app icon."
      >
        <div className="flex aspect-video items-center justify-center gap-12 rounded-lg material-small" style={{ background: LOGO_COLORS.offBlack }}>
          {KEY_SIZES.map((size) => (
            <figure key={size} className="flex flex-col items-center gap-3">
              <GoldMark size={size} rounded />
              <figcaption className="text-label-12" style={{ color: "rgb(255 255 255 / 0.6)" }}>
                {size}px
              </figcaption>
            </figure>
          ))}
        </div>
      </KitSection>

      <KitSection
        title="One color"
        description="The mark in a single color, drawn from its vectors, with the eyes cut out so the background shows through. For where the full-color gold won’t work."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {COLORWAYS.map((way) => (
            <figure key={way.id} className="flex flex-col gap-2">
              <div
                className="flex aspect-4/3 items-center justify-center rounded-lg material-small"
                style={{ background: way.background, color: way.color }}
              >
                <TwinMark className="size-20" role="img" aria-label={`Twin’s mark, ${way.name.toLowerCase()}`} />
              </div>
              <figcaption className="flex flex-col gap-1">
                <span className="text-label-13 text-secondary">{way.name}</span>
                <SvgDownloads svg={twinSvg(way.color)} aspect={1} name={`twin-mark-${way.id}`} />
              </figcaption>
            </figure>
          ))}
        </div>
      </KitSection>

      <KitSection title="Construction" description="The mark’s proportions, from its vectors. The eyes sit centered, a little closer to each other than to the sides.">
        <div className="grid grid-cols-1 overflow-hidden rounded-lg bg-primary material-small md:grid-cols-2">
          <div className="flex aspect-square items-center justify-center md:aspect-auto md:py-10" style={{ background: LOGO_COLORS.offBlack }}>
            <Construction />
          </div>
          <dl className="flex flex-col justify-center divide-y divide-divider-primary px-6">
            {PROPORTIONS.map((p) => (
              <div key={p.name} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-label-13 text-secondary">{p.name}</dt>
                <dd className="text-right text-label-14-medium">{p.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </KitSection>

      <KitSection title="Color" description="The colors Twin’s mark is made of: a bronze base, lit in gold, cream and amber, shaded in umber, with off-black eyes.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TWIN_COLORS.map((color) => (
            <Swatch key={color.id} color={color} />
          ))}
        </div>
      </KitSection>
    </KitPage>
  );
}
