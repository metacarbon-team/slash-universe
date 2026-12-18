// The brand kit's overview: what the brand stands for, and the way into its sections, each with a
// glimpse of what's there.

import Link from "next/link";
import type { ReactNode } from "react";
import { LOGO_COLORS, LOGOTYPE, LogoMark } from "@/components/slash-logo";
import { COLOR_GROUPS } from "./brand";
import { KitPage, KitSection } from "./kit-page";
import { BASE } from "./sections";

/** The values the secondary colors carry. */
const VALUES = COLOR_GROUPS.find((g) => g.id === "secondary")!.colors;
const SWATCHES = COLOR_GROUPS.flatMap((g) => g.colors);

function SectionCard({ href, name, description, children }: { href: string; name: string; description: string; children: ReactNode }) {
  return (
    <Link href={href} className="group flex flex-col overflow-hidden rounded-lg bg-primary material-small transition hover:bg-secondary">
      <div className="flex h-36 items-center justify-center border-b border-divider-primary">{children}</div>
      <div className="flex flex-col gap-0.5 p-4">
        <span className="text-label-14-medium">{name}</span>
        <span className="text-body-13 text-secondary">{description}</span>
      </div>
    </Link>
  );
}

export function OverviewPage() {
  return (
    <KitPage
      title="Overview"
      intro={
        <p>
          Slash’s brand is professional and minimal: off-black and white for structure, gold, silver and carbon for emphasis, IvyPresto Display
          for headlines and Inter for everything else.
        </p>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SectionCard href={`${BASE}/logo`} name="Logo" description="The logotype and logomark, with downloads and how to use them.">
          <div className="flex size-full items-center justify-center" style={{ background: LOGO_COLORS.offBlack, color: LOGO_COLORS.white }}>
            <LogoMark variant={LOGOTYPE} className="h-10 w-auto" />
          </div>
        </SectionCard>
        <SectionCard href={`${BASE}/color`} name="Color" description="Primary, secondary and tertiary colors, and the background gradient.">
          <div className="flex size-full">
            {SWATCHES.map((c) => (
              <span key={c.id} className="flex-1" style={{ background: c.hex }} />
            ))}
          </div>
        </SectionCard>
        <SectionCard href={`${BASE}/typography`} name="Typography" description="IvyPresto Display and Inter, at every size the brand uses.">
          <span className="text-primary" style={{ fontFamily: '"IvyPresto Display", ui-serif, Georgia, serif', fontSize: 56, lineHeight: 1 }}>
            Aa
          </span>
        </SectionCard>
      </div>
      <KitSection title="What it stands for" description="Each secondary color carries one of Slash’s values.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.id} className="flex flex-col gap-3 rounded-lg bg-primary p-4 material-small">
              <div className="flex items-center gap-3">
                <span className="size-6 shrink-0 rounded-full material-small" style={{ background: v.hex }} />
                <span className="text-label-14-medium">{v.role}</span>
                <span className="ml-auto text-label-12 text-tertiary">{v.name}</span>
              </div>
              <p className="text-body-13 text-secondary">{v.value}</p>
            </div>
          ))}
        </div>
      </KitSection>
    </KitPage>
  );
}
