// One Slash app component or pattern on its own page: what it is, how to import it, where it came
// from in Slash's code and how it differs, its spec tree and anatomy, its rules, its changelog and
// its files. As data: live examples need the prototype frame, so they aren't here yet.

import { CodeBlock, SpecTree } from "@slash-universe/internal-app";
import { Anatomy, Files, Guidelines, KindLine, Part, specTreeFor, Text, type Entry, type Group } from "../../_review/review";
import { History } from "./changelog";
import { ReviewPage, StatusMeta } from "./entry";

type WithOrigin = Entry & { metadata?: { origin?: { note?: string } } };

export function SlashEntryPage({ entry, group }: { entry: Entry; group: Group }) {
  const importLine = entry.imports?.[0]?.code;
  const spec = specTreeFor(entry);
  const origin = (entry as WithOrigin).metadata?.origin?.note;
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
      {origin ? (
        <Part id="origin" title="From Slash's code" description="Where it came from, and how it differs. Live examples come with the prototype frame.">
          <p className="max-w-170 text-body-14 text-secondary">
            <Text>{origin}</Text>
          </p>
        </Part>
      ) : null}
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
