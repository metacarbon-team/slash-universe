// One component or pattern on its own page: what it is, how to import it, the
// live examples, its traits and anatomy, its rules, and its files.

import { CodeBlock, manifest } from "@slash-universe/internal-app";
import { Playground, Specimen } from "../components/specimens";
import { Anatomy, Files, Guidelines, KindLine, Part, ReviewPage, StatusMeta, Text, TraitTree, type Entry, type Group } from "./entry";

// The button entry as it's written, for the code block's examples.
const buttonYaml = manifest.files.find((f) => f.path.endsWith("components/button.dsds.yaml"))?.yaml ?? "";
const excerpt = buttonYaml.split("\n").slice(4, 24).join("\n");

// Components with a playground (see Playground in specimens.tsx). Grows one at a time.
const PLAYGROUNDS = new Set(["button"]);

export function EntryPage({ entry, group }: { entry: Entry; group: Group }) {
  const importLine = entry.imports?.[0]?.code;
  return (
    <ReviewPage title={entry.name} group={group} meta={<StatusMeta entry={entry} />}>
      <div className="flex flex-col gap-4">
        <KindLine entry={entry} />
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
        <div className="rounded-md bg-primary p-6 material-small">
          <Specimen id={entry.id} yaml={excerpt} />
        </div>
      </Part>
      {entry.traits ? (
        <Part id="traits" title="Traits">
          <TraitTree entry={entry} />
        </Part>
      ) : null}
      <Part id="anatomy" title="Anatomy">
        <Anatomy entry={entry} />
      </Part>
      <Part id="guidelines" title="Guidelines">
        <Guidelines entry={entry} />
      </Part>
      <Files entry={entry} />
    </ReviewPage>
  );
}
