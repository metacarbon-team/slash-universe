// Every Slash app component as a card: its name, what it is, and a preview. Slash app's components
// render only in frames, so each card's preview is a small frame of its own (SlashPreview).

import type { Metadata } from "next";
import { ComponentGrid } from "../../_review/component-grid";
import { GROUPS, hrefFor, ReviewPage, system, VersionMeta } from "../_review/entry";
import { SlashPreview } from "../_review/examples";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Components · Slash app" };

/** The version the frames load: the one these entries are. */
const VERSION = system.metadata?.version ?? "0.1.0";

export default async function Components() {
  await requireUser();
  return (
    <ReviewPage title="Components" meta={<VersionMeta />} wide>
      <ComponentGrid
        entries={GROUPS.components}
        hrefFor={(id) => hrefFor("components", id)}
        preview={(id, initial) => <SlashPreview id={id} version={VERSION} fallback={initial} />}
      />
    </ReviewPage>
  );
}
