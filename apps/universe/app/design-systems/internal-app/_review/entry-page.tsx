// Internal app's component and pattern pages: the shared entry page (../../_review/entry-page.tsx)
// with Internal app's own playgrounds and examples, drawn live in the page, and a guide's live
// examples by topic.

import { manifest } from "@slash-universe/internal-app";
import { EntryPage as SharedEntryPage } from "../../_review/entry-page";
import { GuideExample } from "../components/guide-examples";
import { EntryPlayground, Specimen } from "../components/specimens";
import { History } from "./changelog";
import { review, type Entry, type Group } from "./entry";

// The button entry as it's written, for the code block's examples.
const buttonYaml = manifest.files.find((f) => f.path.endsWith("components/button.dsds.yaml"))?.yaml ?? "";
const excerpt = buttonYaml.split("\n").slice(4, 24).join("\n");

// Components with a playground (see EntryPlayground in specimens.tsx). Grows one at a time.
const PLAYGROUNDS = new Set(["button", "icon-button", "avatar", "badge", "breadcrumbs","input", "field", "select", "combobox", "calendar", "date-picker", "menu", "popover", "dialog", "drawer", "hover-card", "accordion", "kbd", "link-chip", "filter", "tooltip", "tabs", "switch", "segmented-control", "table", "pagination", "sidebar","code-block", "empty-state", "alert", "page-header", "checkbox", "slider", "progress", "meter"]);
// The canvas's components.
PLAYGROUNDS.add("canvas-frame");
PLAYGROUNDS.add("canvas-spec");
PLAYGROUNDS.add("layers");
PLAYGROUNDS.add("page-list");
PLAYGROUNDS.add("property-list");
PLAYGROUNDS.add("canvas-sidebar");
PLAYGROUNDS.add("timestamp");

export function EntryPage({ entry, group }: { entry: Entry; group: Group }) {
  return (
    <SharedEntryPage
      review={review}
      History={History}
      entry={entry}
      group={group}
      playground={PLAYGROUNDS.has(entry.id) ? <EntryPlayground id={entry.id} /> : null}
      examples={<Specimen id={entry.id} yaml={excerpt} />}
      topicExample={(topic) => <GuideExample entry={entry.id} topic={topic} />}
    />
  );
}
