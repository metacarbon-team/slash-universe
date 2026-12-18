// The brand kit's Logo page: Slash's logotype and logomark in the brand's colors, with downloads,
// then the rules for using them: backgrounds and the safe area, drawn to scale.

import type { CSSProperties } from "react";
import { LOGO_COLORS, LOGOMARK, LOGOTYPE, LogoMark, type LogoVariant } from "@/components/slash-logo";
import { KitPage, KitSection } from "./kit-page";
import { LogoDownloads } from "./logo-downloads";

const VARIANTS: Array<{ variant: LogoVariant; description: string; size: string }> = [
  { variant: LOGOTYPE, description: "The S and “lash”. The logo to use wherever there’s room for it.", size: "h-12 w-auto" },
  {
    variant: LOGOMARK,
    description: "The S on its own: a mark that stands for Slash without any text. For square spots, like an avatar, an app icon or a favicon.",
    size: "h-20 w-auto",
  },
];

/** Off-black on white and white on off-black, the brand's backgrounds, and gold on off-black, like its favicons. */
const COLORWAYS = [
  { id: "black-on-white", name: "Off-black on white", background: LOGO_COLORS.white, color: LOGO_COLORS.offBlack },
  { id: "white-on-black", name: "White on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white },
  { id: "gold-on-black", name: "Gold on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.gold },
] as const;

/** The safe area, as padding around the logo at a given height in pixels. */
const SAFE_AREA: Array<{ variant: LogoVariant; rule: string; height: number; padding: (h: number, w: number) => CSSProperties }> = [
  {
    variant: LOGOTYPE,
    rule: "Half the logotype’s height (X/2) on every side.",
    height: 64,
    padding: (h) => ({ padding: h / 2 }),
  },
  {
    variant: LOGOMARK,
    rule: "60% of the logomark’s width on each side, and 30% of its height above and below.",
    height: 112,
    padding: (h, w) => ({ paddingInline: w * 0.6, paddingBlock: h * 0.3 }),
  },
];

export function LogoPage() {
  return (
    <KitPage
      title="Logo"
      intro={<p>Slash’s logo comes as a logotype and a logomark. Download them here rather than redrawing or recoloring them.</p>}
    >
      {VARIANTS.map(({ variant, description, size }) => (
        <KitSection key={variant.id} title={variant.name} description={description}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {COLORWAYS.map((way) => (
              <figure key={way.id} className="flex flex-col gap-2">
                <div
                  className="flex aspect-4/3 items-center justify-center rounded-lg material-small"
                  style={{ background: way.background, color: way.color }}
                >
                  <LogoMark variant={variant} className={size} role="img" aria-label={`Slash ${variant.name.toLowerCase()}, ${way.name.toLowerCase()}`} />
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="text-label-13 text-secondary">{way.name}</span>
                  <LogoDownloads variant={variant.id} color={way.color} name={`slash-${variant.id}-${way.id}`} />
                </figcaption>
              </figure>
            ))}
          </div>
        </KitSection>
      ))}

      <KitSection
        title="Background"
        description="Put the logo on the brand’s own backgrounds, off-black or white. It keeps the logo simple to use and easy to recognize."
      >
        <div className="grid grid-cols-1 overflow-hidden rounded-lg material-small md:grid-cols-2">
          <div className="flex aspect-video items-center justify-center" style={{ background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white }}>
            <LogoMark variant={LOGOTYPE} className="h-14 w-auto" role="img" aria-label="Slash logotype in white on off-black" />
          </div>
          <div className="flex aspect-video items-center justify-center" style={{ background: LOGO_COLORS.white, color: LOGO_COLORS.offBlack }}>
            <LogoMark variant={LOGOTYPE} className="h-14 w-auto" role="img" aria-label="Slash logotype in off-black on white" />
          </div>
        </div>
      </KitSection>

      <KitSection
        title="Safe area"
        description="Keep the space around the logo clear, of other logos and of anything else, so the brand reads at its best. The shaded area is the least space to leave."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SAFE_AREA.map(({ variant, rule, height, padding }) => {
            const width = (variant.width / variant.height) * height;
            return (
              <figure key={variant.id} className="flex flex-col gap-2">
                <div
                  className="flex aspect-4/3 items-center justify-center rounded-lg material-small"
                  style={{ background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white }}
                >
                  <div style={{ ...padding(height, width), background: "rgb(255 255 255 / 0.08)", outline: "1px dashed rgb(255 255 255 / 0.4)" }}>
                    <LogoMark variant={variant} style={{ height, width }} role="img" aria-label={`Slash ${variant.name.toLowerCase()} in its safe area`} />
                  </div>
                </div>
                <figcaption className="flex flex-col gap-0.5">
                  <span className="text-label-13 text-primary">{variant.name}</span>
                  <span className="text-body-13 text-secondary">{rule}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </KitSection>
    </KitPage>
  );
}
