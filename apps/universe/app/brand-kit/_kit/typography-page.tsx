// The brand kit's Typography page: IvyPresto Display for headlines and Inter for everything else,
// each style at its size, line height and tracking, set in the font itself.

import type { CSSProperties } from "react";
import { cssWeight, DISPLAY, TEXT, type TypeStyle } from "./brand";
import { KitPage, KitSection } from "./kit-page";

/** IvyPresto isn't bundled: its licence for this app hasn't been checked. It shows when it's installed. */
const IVY = '"IvyPresto Display", "IvyPresto", ui-serif, Georgia, serif';
const INTER = '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif';

/** Tracking as the deck writes it, like "-2%", in em. */
const em = (tracking: string) => `${parseFloat(tracking) / 100}em`;

function Style({ style, family, italic }: { style: TypeStyle; family: string; italic?: boolean }) {
  const first = style.sizes[0];
  const css: CSSProperties = {
    fontFamily: family,
    fontSize: first.size,
    lineHeight: first.lineHeight,
    letterSpacing: em(first.tracking),
    fontWeight: cssWeight(first.weight),
  };
  return (
    <div className="flex flex-col gap-3 border-t border-divider-primary pt-4 lg:flex-row lg:gap-8">
      <div className="flex w-52 shrink-0 flex-col gap-1">
        <span className="text-label-14-medium">{style.name}</span>
        {style.sizes.map((s, i) => (
          <span key={i} className="text-mono-label-12 text-tertiary">
            {s.size} / {s.lineHeight} · {s.tracking} · {s.weight}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-hidden text-primary">
        <p style={css} className="break-words">
          {style.sample}
        </p>
        {italic ? (
          <p style={{ ...css, fontStyle: "italic" }} className="break-words">
            {style.sample}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function TypographyPage() {
  return (
    <KitPage
      title="Typography"
      intro={
        <>
          <p>Two typefaces: IvyPresto Display for headlines, Inter for body text and everything else.</p>
          <p className="text-tertiary">
            IvyPresto Display isn’t loaded by this app, since its licence for it hasn’t been checked. Its samples show in IvyPresto when it’s
            installed on your computer, and in a fallback serif otherwise.
          </p>
        </>
      }
    >
      <KitSection title={DISPLAY.family} description={DISPLAY.description}>
        <div className="flex flex-col gap-6">
          {DISPLAY.styles.map((style) => (
            <Style key={style.name} style={style} family={IVY} italic />
          ))}
        </div>
      </KitSection>
      <KitSection title={TEXT.family} description={TEXT.description}>
        <div className="flex flex-col gap-6">
          {TEXT.styles.map((style) => (
            <Style key={style.name} style={style} family={INTER} />
          ))}
        </div>
      </KitSection>
    </KitPage>
  );
}
