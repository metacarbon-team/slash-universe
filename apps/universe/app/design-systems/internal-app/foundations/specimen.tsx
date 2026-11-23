// The specimen for one foundation, from the resolved DTCG tokens, named from
// their DSDS entries.

import { tokens, type Token } from "@slash-universe/internal-app";
import { byId } from "../_review/entry";
import { ColorSpecimen } from "./color-specimen";
import { MaterialSpecimen, MotionSpecimen, RadiusSpecimen, SizeSpecimen, SpaceSpecimen, TypeSpecimen } from "./specimens";

const named = tokens.map((t) => ({ ...t, name: byId.get(t.id)?.name ?? t.id }));

// Foundations whose page shows examples on canvases (see examples.tsx). Grows one at a time. Here,
// not in examples.tsx, because that's a client module and this is read on the server.
const EXAMPLES = new Set(["radius", "space", "size", "motion", "material", "icons", "typography", "color"]);
export const hasExamples = (id: string) => EXAMPLES.has(id);
// Icons have no tokens of their own; their sizes are on the Sizes page.
export const hasTokens = (id: string) => id !== "icons";
// Colors are almost all tokens, so each group is a section of the page, with no Tokens part around them.
export const tokensAreSections = (id: string) => id === "color";
const tokensFor = (prefixes: string[]) => named.filter((t: Token) => prefixes.some((p) => t.id === p || t.id.startsWith(p + ".")));

export function FoundationSpecimen({ id }: { id: string }) {
  switch (id) {
    case "color":
      return <ColorSpecimen tokens={named.filter((t) => t.palette || t.id.startsWith("color."))} />;
    case "typography":
      return <TypeSpecimen tokens={tokensFor(["font", "type"])} />;
    case "space":
      return <SpaceSpecimen tokens={tokensFor(["space"])} />;
    case "size":
      return <SizeSpecimen tokens={tokensFor(["size"])} />;
    case "radius":
      return <RadiusSpecimen tokens={tokensFor(["radius"])} />;
    case "material":
      return <MaterialSpecimen tokens={tokensFor(["material", "ring"])} />;
    case "motion":
      return <MotionSpecimen tokens={tokensFor(["motion"])} />;
    default:
      return null;
  }
}
