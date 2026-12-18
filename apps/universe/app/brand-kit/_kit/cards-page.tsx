// The brand kit's Cards page: Slash's bank cards. Two physical designs, Slash and Global, each in gold,
// silver and black, front and back, and the virtual card; each finish's gradient and the card's size.
// The cards are code (components/bank-card.tsx), colored as Figma's and sized as the card lab's; the card
// lab shows them lit, in 3D.

import Link from "next/link";
import { BankCard, CARD_DESIGNS, CARD_FINISHES, CARD_SIZE, finishCss, type CardDesign, type CardSide } from "@/components/bank-card";
import { CopyValue } from "./copy-value";
import { KitPage, KitSection } from "./kit-page";
import { BASE } from "./sections";

const SIZES = "(min-width: 1024px) 300px, (min-width: 768px) 33vw, 100vw";

/** The physical cards' finishes: gold, silver and black. */
const MATERIALS = CARD_FINISHES.flatMap((f) => (f.id === "virtual" ? [] : [{ ...f, id: f.id }]));

function CardRow({ design, side }: { design: CardDesign; side: CardSide }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {MATERIALS.map((f) => (
        <figure key={f.id} className="flex flex-col gap-2">
          <BankCard design={design} material={f.id} side={side} sizes={SIZES} className="w-full shadow-[0_8px_24px_rgb(0_0_0/0.16)]" />
          <figcaption className="text-label-13 text-secondary">{f.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}


export function CardsPage() {
  const [w, h] = CARD_SIZE.mm;
  return (
    <KitPage
      title="Cards"
      intro={
        <>
          <p>
            Slash’s bank cards come in two designs, Slash and Global, each in gold, silver and black, and a virtual card. Gold and silver are
            metal under a matte coat; black is plastic.
          </p>
          <p>
            Slash and the virtual card are drawn in code from the Figma card vectors, with Figma’s gradients, at the{" "}
            <Link href={`${BASE}/showcase/card-lab`} className="text-primary underline underline-offset-2">
              card lab
            </Link>
            ’s proportions. Global uses the card lab’s own art, with the chip drawn over it. The card lab shows them lit, in 3D.
          </p>
        </>
      }
    >
      {CARD_DESIGNS.map((d) => (
        <KitSection key={d.id} title={d.name} description={`${d.description} ${d.network}.`}>
          {d.id === "virtual" ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <BankCard design="virtual" sizes={SIZES} className="w-full shadow-[0_8px_24px_rgb(0_0_0/0.16)]" />
            </div>
          ) : (
            <>
              <CardRow design={d.id} side="front" />
              <CardRow design={d.id} side="back" />
            </>
          )}
        </KitSection>
      ))}
      <KitSection title="Finishes" description="Each finish’s base gradient, from its lit center out. A soft wash, darker edges and a highlight go over it on the card.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CARD_FINISHES.map((f) => (
            <figure key={f.id} className="flex flex-col overflow-hidden rounded-lg bg-primary material-small">
              <div className="h-24" style={{ background: finishCss(f), boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
              <figcaption className="flex flex-col gap-2 p-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-label-16-medium">{f.name}</span>
                  <span className="text-label-13 text-secondary">{f.stock}</span>
                </div>
                <div className="-ml-2 flex flex-col items-start">
                  {f.base.map(([offset, hex]) => (
                    <div key={offset} className="flex items-center gap-2">
                      <CopyValue value={hex} label={`${f.name} at ${Math.round(offset * 100)}%`} />
                      <span className="text-label-12 text-tertiary">{Math.round(offset * 100)}%</span>
                    </div>
                  ))}
                </div>
              </figcaption>
            </figure>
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
