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
// One id a line, so adding a component never touches another's line.
const PLAYGROUNDS = new Set([
  "input-group",
  "aggregations",
  "alert",
  "avatar",
  "badge",
  "inline-chip",
  "breadcrumbs",
  "button",
  "counter",
  "button-group",
  "calendar",
  "checkbox",
  "collapsible",
  "combobox",
  "date-picker",
  "description-list",
  "list-item",
  "list",
  "choicebox",
  "truncate",
  "timestamp",
  "dialog",
  "drawer",
  "empty-state",
  "entity-icon",
  "filter-pill",
  "icon-button",
  "input",
  "menu",
  "page-header",
  "payment-card",
  "popover",
  "progress-bar",
  "radio-group",
  "segmented-control",
  "select",
  "separator",
  "bleed",
  "spinner",
  "skeleton",
  "switch",
  "spreadsheet",
  "table",
  "table-toolbar",
  "tabs",
  "textarea",
  "toast",
  "tooltip",
  "hover-card",
  "card",
  "upload-zone",
  "stepper",
  "chart",
  "flow-shell",
  "scroll-area",
]);
// Sidebar and App shell are whole frames, and Aggregations has nothing to switch: examples, no playground.
const EXAMPLES = new Set([...PLAYGROUNDS, "form", "app-shell", "sidebar", "progress-circle", "crypto-icon", "kbd", "transaction-list"]);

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
