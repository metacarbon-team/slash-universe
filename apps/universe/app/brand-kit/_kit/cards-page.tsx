// The brand kit's Cards page: Slash's bank cards as the card lab models them. Two designs, Slash and
// Global, each in gold, silver and black, front and back, with each finish's colors and the card's size.
// The cards are code (components/bank-card.tsx); the card lab shows them lit, in 3D.

import Link from "next/link";
import { BankCard, CARD_DESIGNS, CARD_FINISHES, CARD_SIZE, type CardDesign, type CardSide } from "@/components/bank-card";
import { CopyValue } from "./copy-value";
import { KitPage, KitSection } from "./kit-page";
import { BASE } from "./sections";

const SIZES = "(min-width: 1024px) 300px, (min-width: 768px) 33vw, 100vw";

function CardRow({ design, side }: { design: CardDesign; side: CardSide }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {CARD_FINISHES.map((f) => (
        <figure key={f.id} className="flex flex-col gap-2">
          <BankCard design={design} material={f.id} side={side} sizes={SIZES} className="w-full shadow-[0_8px_24px_rgb(0_0_0/0.16)]" />
          <figcaption className="text-label-13 text-secondary">{f.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const FINISH_COLORS = [
  { key: "coat", name: "Coat" },
  { key: "lines", name: "Lines" },
  { key: "chip", name: "Chip" },
  { key: "ink", name: "Back print" },
] as const;

export function CardsPage() {
  const [w, h] = CARD_SIZE.mm;
  return (
    <KitPage
      title="Cards"
      intro={
        <>
          <p>
            Slash’s bank cards come in two designs, Slash and Global, each in gold, silver and black. Gold and silver are metal under a matte
            coat; black is plastic.
          </p>
          <p>
            The Slash design is drawn in code, from the Figma card vectors in the{" "}
            <Link href={`${BASE}/showcase/card-lab`} className="text-primary underline underline-offset-2">
              card lab
            </Link>
            ’s colors. The Global design uses the card lab’s own art, with the chip drawn over it. The card lab shows both lit, in 3D.
          </p>
        </>
      }
    >
      {CARD_DESIGNS.map((d) => (
        <KitSection key={d.id} title={d.name} description={`${d.description} ${d.network}.`}>
          <CardRow design={d.id} side="front" />
          <CardRow design={d.id} side="back" />
        </KitSection>
      ))}
      <KitSection title="Finishes" description="Each material’s colors. On the Slash design the lines, wordmark and VISA show the lines color.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CARD_FINISHES.map((f) => (
            <div key={f.id} className="flex flex-col rounded-lg bg-primary material-small">
              <div className="flex flex-col gap-0.5 border-b border-divider-primary p-4">
                <span className="text-label-16-medium">{f.name}</span>
                <span className="text-label-13 text-secondary">{f.stock}</span>
              </div>
              <div className="flex flex-col gap-1 p-2">
                {FINISH_COLORS.map((c) => (
                  <div key={c.key} className="flex items-center gap-3 pl-2">
                    <span className="size-5 shrink-0 rounded-sm" style={{ background: f[c.key], boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
                    <span className="flex-1 text-label-13">{c.name}</span>
                    <CopyValue value={f[c.key]} label={`${f.name} ${c.name.toLowerCase()} hex`} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </KitSection>
      <KitSection title="Size" description="Every card is the standard bank card size, CR80.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            ["Width", `${w} mm`],
            ["Height", `${h} mm`],
            ["Corner radius", `${CARD_SIZE.radiusMm} mm`],
          ].map(([name, value]) => (
            <div key={name} className="flex items-center justify-between rounded-lg bg-primary py-2 pr-2 pl-4 material-small">
              <span className="text-label-13 text-secondary">{name}</span>
              <CopyValue value={value} label={name.toLowerCase()} />
            </div>
          ))}
        </div>
      </KitSection>
    </KitPage>
  );
}
