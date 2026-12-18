// The brand kit's Color page: Slash's primary, secondary and tertiary colors, each with its hex and
// RGB to copy and what it's for, and the background accent gradient.

import { BACKGROUND_GRADIENT, COLOR_GROUPS, type BrandColor } from "./brand";
import { LOGO_COLORS } from "@/components/slash-logo";
import { CopyValue } from "./copy-value";
import { KitPage, KitSection } from "./kit-page";

/** What the gradient sits on: it starts fully transparent. */
const OFF_BLACK = LOGO_COLORS.offBlack;

export function Swatch({ color }: { color: BrandColor }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-lg bg-primary material-small">
      {/* An inset hairline, so white still shows its edge on the white card. */}
      <div className="h-32" style={{ background: color.hex, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
      <figcaption className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-label-16-medium">{color.name}</span>
          <span className="text-label-13 text-secondary">{color.role}</span>
        </div>
        <p className="flex-1 text-body-13 text-secondary">{color.description}</p>
        <div className="-ml-2 flex flex-wrap items-center">
          <CopyValue value={color.hex} label={`${color.name}'s hex`} />
          <CopyValue value={`rgb(${color.rgb.join(" ")})`} label={`${color.name}'s RGB`} />
        </div>
      </figcaption>
    </figure>
  );
}

export function ColorPage() {
  const { from, to } = BACKGROUND_GRADIENT;
  return (
    <KitPage title="Color" intro={<p>Off-black and white carry the brand. Gold, silver and carbon set hierarchy and emphasis, and two tertiary colors add warmth where it helps.</p>}>
      {COLOR_GROUPS.map((group) => (
        <KitSection key={group.id} title={group.name} description={group.description}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {group.colors.map((color) => (
              <Swatch key={color.id} color={color} />
            ))}
          </div>
        </KitSection>
      ))}
      <KitSection title="Background accent gradient" description={BACKGROUND_GRADIENT.description}>
        <div className="flex flex-col overflow-hidden rounded-lg bg-primary material-small">
          <div
            className="flex h-56 flex-col items-center justify-center gap-2 px-6 text-center"
            style={{ background: `linear-gradient(180deg, rgb(${from.rgb.join(" ")} / 0), ${to.hex}), ${OFF_BLACK}`, color: "#FFFFFF" }}
          >
            <span className="text-heading-28">Apply in less than 10 minutes today</span>
            <span className="text-body-14 opacity-70">Join over 1,000+ businesses already using Slash.</span>
          </div>
          <div className="grid grid-cols-1 divide-divider-primary md:grid-cols-2 md:divide-x">
            {[from, to].map((stop, i) => (
              <div key={stop.hex} className="flex items-center gap-3 p-4">
                <span className="size-8 shrink-0 rounded-sm material-small" style={{ background: stop.hex }} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-label-14-medium">{stop.name}</span>
                  <span className="text-label-12 text-tertiary">{i === 0 ? "Top, at 0% opacity" : "Bottom, at 100% opacity"}</span>
                </div>
                <CopyValue value={stop.hex} label={`${stop.name}'s hex`} />
              </div>
            ))}
          </div>
        </div>
        <p className="max-w-170 text-body-13 text-tertiary">{BACKGROUND_GRADIENT.note}</p>
      </KitSection>
    </KitPage>
  );
}
