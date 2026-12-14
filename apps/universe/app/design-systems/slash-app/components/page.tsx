// Every Slash app component as a card: its name and what it is. Its components render in a frame
// on their own pages, so the cards have no previews yet.

import type { Metadata } from "next";
import { ComponentGrid } from "../../_review/component-grid";
import { GROUPS, hrefFor, ReviewPage, VersionMeta } from "../_review/entry";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Components · Slash app" };

export default async function Components() {
  await requireUser();
  return (
    <ReviewPage title="Components" meta={<VersionMeta />} wide>
      <ComponentGrid entries={GROUPS.components} hrefFor={(id) => hrefFor("components", id)} />
    </ReviewPage>
  );
}
