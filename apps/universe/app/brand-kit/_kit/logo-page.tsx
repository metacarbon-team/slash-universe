// The brand kit's Logo page: Slash's logotype and logomark, on the backgrounds the brand guidelines
// use, with downloads, and the guidelines' rules for background and safe area.

import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { buttonStyles, PageHeader } from "@slash-universe/internal-app";
import { LOGO_COLORS, LOGOMARK, LOGOTYPE, LogoMark, type LogoVariant } from "@/components/slash-logo";
import { GUIDELINES, GUIDELINES_NOTE } from "./guidelines";
import { LogoDownloads } from "./logo-downloads";

const VARIANTS: Array<{ variant: LogoVariant; description: string; safeArea: string; size: string }> = [
  {
    variant: LOGOTYPE,
    description: "The S and “lash”. The logo to use wherever there’s room for it.",
    safeArea: "Keep half the logotype’s height clear on every side.",
    size: "h-14 w-auto",
  },
  {
    variant: LOGOMARK,
    description: "The S on its own, a mark that represents Slash without any text. For square spots, like an avatar, an app icon or a favicon.",
    safeArea: "Keep 60% of its width clear on each side, and 30% of its height above and below.",
    size: "h-24 w-auto",
  },
];

/** Off-black on white and white on off-black, the guidelines' backgrounds, and gold on off-black, like its favicons. */
const COLORWAYS = [
  { id: "black-on-white", name: "Off-black on white", background: LOGO_COLORS.white, color: LOGO_COLORS.offBlack },
  { id: "white-on-black", name: "White on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white },
  { id: "gold-on-black", name: "Gold on off-black", background: LOGO_COLORS.offBlack, color: LOGO_COLORS.gold },
] as const;

export function LogoPage() {
  return (
    <>
      <PageHeader
        title="Logo"
        actions={
          <Link href={GUIDELINES.logo} target="_blank" rel="noreferrer" className={buttonStyles({ size: "sm" })}>
            Brand guidelines
            <ArrowUpRight />
          </Link>
        }
        className="border-b border-divider-primary"
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-10 px-8 pt-8 pb-24">
          <div className="flex max-w-170 flex-col gap-2 text-body-14 text-secondary">
            <p>
              Slash’s logo comes as a logotype and a logomark. Use them on the brand’s own backgrounds, off-black (
              {LOGO_COLORS.offBlack}) or white, so the logo stays simple to use and easy to recognize. Download them here rather than
              redrawing or recoloring them, and keep their safe area clear of anything else, other logos included.
            </p>
            <p className="text-tertiary">From the brand guidelines in Figma. {GUIDELINES_NOTE}</p>
          </div>
          {VARIANTS.map(({ variant, description, safeArea, size }) => (
            <section key={variant.id} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-18-semibold">{variant.name}</h2>
                <p className="max-w-170 text-body-14 text-secondary">{description}</p>
                <p className="max-w-170 text-body-14 text-secondary">Safe area: {safeArea}</p>
              </div>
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
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
