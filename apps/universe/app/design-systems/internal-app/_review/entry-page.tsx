// One component or pattern on its own page: what it is, how to import it, the
// live examples, its spec tree and anatomy, its rules, its changelog, and its files.

import { CodeBlock, manifest, SpecTree } from "@slash-universe/internal-app";
import { Playground, Specimen } from "../components/specimens";
import { History } from "./changelog";
import { Anatomy, Files, Guidelines, KindLine, Part, ReviewPage, specTreeFor, StatusMeta, Text, type Entry, type Group } from "./entry";

// The button entry as it's written, for the code block's examples.
const buttonYaml = manifest.files.find((f) => f.path.endsWith("components/button.dsds.yaml"))?.yaml ?? "";
const excerpt = buttonYaml.split("\n").slice(4, 24).join("\n");

// Components with a playground (see Playground in specimens.tsx). Grows one at a time.
const PLAYGROUNDS = new Set(["button", "icon-button", "avatar", "badge", "breadcrumbs","input", "field", "select", "menu", "popover", "dialog", "tooltip", "tabs", "switch", "segmented-control", "table", "code-block", "empty-state", "page-header"]);

export function EntryPage({ entry, group }: { entry: Entry; group: Group }) {
  const importLine = entry.imports?.[0]?.code;
  const spec = specTreeFor(entry);
  return (
    <ReviewPage title={entry.name} group={group} meta={<StatusMeta entry={entry} />}>
      <div className="flex flex-col gap-4">
        <KindLine entry={entry} />
        <h2 className="text-heading-28-semibold">{entry.name}</h2>
        <p className="max-w-170 text-body-16 text-secondary">
          <Text>{entry.description}</Text>
        </p>
        {importLine ? <CodeBlock language="tsx" code={importLine} className="max-w-170" /> : null}
      </div>
      {PLAYGROUNDS.has(entry.id) ? (
        <Part id="playground" title="Playground">
          <Playground id={entry.id} />
        </Part>
      ) : null}
      <Part id="examples" title="Examples">
        <Specimen id={entry.id} yaml={excerpt} />
      </Part>
      {spec ? (
        <Part id="spec-tree" title="Spec tree" description={spec.description}>
          <SpecTree tree={spec.tree} lanes={spec.lanes} />
        </Part>
      ) : null}
      <Part id="anatomy" title="Anatomy">
        <Anatomy entry={entry} />
      </Part>
      <Part id="guidelines" title="Guidelines">
        <Guidelines entry={entry} />
      </Part>
      <Part id="changelog" title="Changelog">
        <History entry={entry} />
      </Part>
      <Files entry={entry} />
    </ReviewPage>
  );
}
