// The brand kit's Logo page: Slash's wordmark and lettermark, each on light and on dark, with
// downloads. Both are drawn from Figma's Dash Symbols library (components/slash-logo.tsx).

import { PageHeader } from "@slash-universe/internal-app";
import { LETTERMARK, LOGO_COLORS, LogoMark, WORDMARK, type LogoVariant } from "@/components/slash-logo";
import { LogoDownloads } from "./logo-downloads";

const VARIANTS: Array<{ variant: LogoVariant; description: string; size: string }> = [
  {
    variant: WORDMARK,
    description: "The S and “lash”. Use it wherever there's room for it: decks, documents, headers and sign-offs.",
    size: "h-16 w-auto",
  },
  {
    variant: LETTERMARK,
    description: "The S on its own. For square spots where the wordmark won't fit, like an avatar, an app icon or a favicon.",
    size: "h-24 w-auto",
  },
];

const BACKGROUNDS = [
  { id: "light", name: "On light", background: LOGO_COLORS.white, color: LOGO_COLORS.ink, file: "ink" },
  { id: "dark", name: "On dark", background: LOGO_COLORS.ink, color: LOGO_COLORS.white, file: "white" },
] as const;

export function LogoPage() {
  return (
    <>
      <PageHeader title="Logo" className="border-b border-divider-primary" />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-10 px-8 pt-8 pb-24">
          <p className="max-w-170 text-body-14 text-secondary">
            Slash’s logo comes as a wordmark and a lettermark, in Slash’s ink ({LOGO_COLORS.ink}) on light backgrounds and in white on
            dark ones. Download them here rather than redrawing or recoloring them.
          </p>
          {VARIANTS.map(({ variant, description, size }) => (
            <section key={variant.id} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-18-semibold">{variant.name}</h2>
                <p className="max-w-170 text-body-14 text-secondary">{description}</p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {BACKGROUNDS.map((bg) => (
                  <figure key={bg.id} className="flex flex-col gap-2">
                    <div
                      className="flex aspect-video items-center justify-center rounded-lg material-small"
                      style={{ background: bg.background, color: bg.color }}
                    >
                      <LogoMark variant={variant} className={size} role="img" aria-label={`Slash ${variant.name.toLowerCase()}, ${bg.name.toLowerCase()}`} />
                    </div>
                    <figcaption className="flex items-center justify-between gap-2">
                      <span className="text-label-13 text-secondary">{bg.name}</span>
                      <LogoDownloads variant={variant.id} color={bg.color} name={`slash-${variant.id}-${bg.file}`} />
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
