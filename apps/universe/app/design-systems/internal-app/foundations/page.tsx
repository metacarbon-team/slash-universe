// Internal app foundations, for design review. Reads the DSDS entries and the
// resolved DTCG tokens from the system package; nothing here is hand-copied.
// This becomes the human view of foundation entries once the shell lands.

import type { Metadata } from "next";
import { tokens, type Token } from "@slash-universe/internal-app";
import { ColorSpecimen } from "./color-specimen";
import { byId, Guidelines, KindLine, Meta, ReviewFrame, system, Text } from "../_review/entry";
import {
  IconSpecimen,
  MotionSpecimen,
  RadiusSpecimen,
  MaterialSpecimen,
  SizeSpecimen,
  SpaceSpecimen,
  TypeSpecimen,
} from "./specimens";

export const metadata: Metadata = { title: "Foundations · Internal app" };

const ORDER = ["color", "typography", "space", "size", "radius", "material", "motion", "icons"] as const;

// Tokens, named from their DSDS entry where they have one.
const named = tokens.map((t) => ({ ...t, name: byId.get(t.id)?.name ?? t.id }));
const tokensFor = (prefixes: string[]) => named.filter((t: Token) => prefixes.some((p) => t.id === p || t.id.startsWith(p + ".")));

const SPECIMEN: Record<(typeof ORDER)[number], React.ReactNode> = {
  color: <ColorSpecimen tokens={named.filter((t) => t.palette || t.id.startsWith("color."))} />,
  typography: <TypeSpecimen tokens={tokensFor(["font", "type"])} />,
  space: <SpaceSpecimen tokens={tokensFor(["space"])} />,
  size: <SizeSpecimen tokens={tokensFor(["size"])} />,
  radius: <RadiusSpecimen tokens={tokensFor(["radius"])} />,
  material: <MaterialSpecimen tokens={tokensFor(["material"])} />,
  motion: <MotionSpecimen tokens={tokensFor(["motion"])} />,
  icons: <IconSpecimen />,
};

export default function FoundationsPage() {
  const foundations = ORDER.map((id) => byId.get(id)!).filter(Boolean);
  return (
    <ReviewFrame
      page="foundations"
      nav={
        <nav className="hidden items-center gap-3 text-label-12 text-secondary xl:flex">
          {foundations.map((f) => (
            <a key={f.id} href={`#${f.id}`} className="hover:text-primary">
              {f.name}
            </a>
          ))}
        </nav>
      }
    >
      <div className="mx-auto flex w-full max-w-260 flex-col gap-16 px-8 pt-12 pb-24">
        <section className="flex flex-col gap-3">
          <KindLine entry={system} />
          <h1 className="text-heading-28-semibold">Foundations</h1>
          <p className="max-w-170 text-body-16 text-secondary">{system.description}</p>
          <Guidelines entry={system} />
        </section>

        {foundations.map((f) => (
          <section key={f.id} id={f.id} className="flex scroll-mt-16 flex-col gap-4">
            <KindLine entry={f} />
            <h2 className="text-heading-20-semibold">{f.name}</h2>
            <p className="max-w-170 text-secondary">
              <Text>{f.description}</Text>
            </p>
            <Guidelines entry={f} />
            <div className="pt-2">{SPECIMEN[f.id as (typeof ORDER)[number]]}</div>
            <Meta>{f.file}</Meta>
          </section>
        ))}
      </div>
    </ReviewFrame>
  );
}
