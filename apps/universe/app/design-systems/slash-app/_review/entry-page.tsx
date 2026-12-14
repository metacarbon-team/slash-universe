// Slash app's component and pattern pages: the shared entry page (../../_review/entry-page.tsx),
// with Slash app's playgrounds and examples, which render in a frame of its published version, and
// what each entry follows in Slash's design.

import { EntryPage } from "../../_review/entry-page";
import type { Entry, Group } from "../../_review/review";
import { History } from "./changelog";
import { review, system } from "./entry";
import { SlashExamples, SlashPlayground } from "./examples";

// Entries with a playground and with examples (see examples.tsx). Here, not there: that's a client
// module, and this is read on the server.
const PLAYGROUNDS = new Set(["button", "checkbox", "icon-button", "badge", "input", "select", "tabs", "table", "panel"]);
// Display and feedback: separator, spinner, avatar, progress, description list, entity icon.
for (const id of ["separator", "spinner", "avatar", "progress", "description-list", "entity-icon"]) PLAYGROUNDS.add(id);
const EXAMPLES = new Set([...PLAYGROUNDS]);

/** The version the frames load: the one these entries are. */
const VERSION = system.metadata?.version ?? "0.1.0";

export function SlashEntryPage({ entry, group }: { entry: Entry; group: Group }) {
  return (
    <EntryPage
      review={review}
      History={History}
      entry={entry}
      group={group}
      playground={PLAYGROUNDS.has(entry.id) ? <SlashPlayground id={entry.id} version={VERSION} /> : null}
      examples={EXAMPLES.has(entry.id) ? <SlashExamples id={entry.id} version={VERSION} /> : null}
      origin={{ title: "Reference", description: "What it follows in Slash's design, and how it differs." }}
    />
  );
}
