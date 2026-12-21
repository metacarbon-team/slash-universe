// Every Internal app component as a card: its name, what it is, and a small live preview.

import type { Metadata } from "next";
import { ComponentGrid } from "../../_review/component-grid";
import { CANVAS_ENTRIES, GROUPS, hrefFor, ReviewPage, VersionMeta } from "../_review/entry";
import { ComponentPreview } from "./previews";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Components · Internal app" };

export default async function Components() {
  await requireUser();
  return (
    <ReviewPage title="Components" meta={<VersionMeta />} wide>
      <ComponentGrid entries={GROUPS.components} canvas={CANVAS_ENTRIES} hrefFor={(id) => hrefFor("components", id)} preview={(id, initial) => <ComponentPreview id={id} fallback={initial} />} />
    </ReviewPage>
  );
}
