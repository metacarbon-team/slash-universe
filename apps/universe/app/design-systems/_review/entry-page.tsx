// One component or pattern on its own page, for any system: what it is, how to import it, the
// playground and the examples on canvases, its spec tree and anatomy, its rules, its changelog and
// its files. Each system brings its own playground and examples: Internal app draws its components
// in the page, every other system in a frame (see frame/).
//
// A pattern whose rules come in topics, like New component, a guide to building the system rather
// than a piece of it, has no playground: its principles and concepts, its anatomy, a part per
// topic with its trees, examples and rules, and its checklist at the end.

import type { ReactNode } from "react";
import { CodeBlock, SpecTree } from "@slash-universe/internal-app";
import {
  Anatomy,
  AnatomyPart,
  Concepts,
  Files,
  Guidelines,
  hasTopics,
  KindLine,
  Part,
  Principles,
  specTreeFor,
  Steps,
  Text,
  Topics,
  type Entry,
  type Group,
  type Review,
} from "./review";

type WithOrigin = Entry & { metadata?: { origin?: { note?: string } } };

export type EntryPageProps = {
  review: Review;
  /** The system's changelog lines for one entry. */
  History: (props: { entry: Entry }) => ReactNode;
  entry: Entry;
  group: Group;
  /** The playground, with properties. */
  playground?: ReactNode;
  /** Canvases, one per variant, size or trait. */
  examples?: ReactNode;
  /** A guide's live example for one of its topics, by the topic's id, like `states`. Nothing for a topic without one. */
  topicExample?: (topic: string) => ReactNode;
  /** Show where the entry came from and how it differs, from its origin note: for a system handed over to someone else. */
  origin?: { title: string; description?: string };
};

export function EntryPage({ review, History, entry, group, playground, examples, topicExample, origin }: EntryPageProps) {
  const { ReviewPage, StatusMeta } = review;
  const importLine = entry.imports?.[0]?.code;
  const spec = specTreeFor(entry);
  const note = (entry as WithOrigin).metadata?.origin?.note;
  const intro = (
    <div className="flex flex-col gap-4">
      <KindLine entry={entry} />
      <h2 className="text-heading-28-semibold">{entry.name}</h2>
      <p className="max-w-170 text-body-16 text-secondary">
        <Text>{entry.description}</Text>
      </p>
      {importLine ? <CodeBlock language="tsx" code={importLine} className="max-w-170" /> : null}
    </div>
  );

  if (hasTopics(entry)) {
    return (
      <ReviewPage title={entry.name} group={group} meta={<StatusMeta entry={entry} />}>
        {intro}
        <Principles entry={entry} />
        <Concepts entry={entry} />
        <AnatomyPart entry={entry} />
        <Topics entry={entry} linkFor={review.linkFor} example={topicExample} />
        <Steps entry={entry} />
        <Part id="changelog" title="Changelog">
          <History entry={entry} />
        </Part>
        <Files entry={entry} />
      </ReviewPage>
    );
  }

  return (
    <ReviewPage title={entry.name} group={group} meta={<StatusMeta entry={entry} />}>
      {intro}
      {playground ? (
        <Part id="playground" title="Playground">
          {playground}
        </Part>
      ) : null}
      {examples ? (
        <Part id="examples" title="Examples">
          {examples}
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
      {/* A pattern's flow, like a table of records' find, sort, pick and act. */}
      <Steps entry={entry} />
      <Part id="guidelines" title="Guidelines">
        <Guidelines entry={entry} linkFor={review.linkFor} />
      </Part>
      {origin && note ? (
        <Part id="origin" title={origin.title} description={origin.description}>
          <p className="max-w-170 text-body-14 text-secondary">
            <Text>{note}</Text>
          </p>
        </Part>
      ) : null}
      <Part id="changelog" title="Changelog">
        <History entry={entry} />
      </Part>
      <Files entry={entry} />
    </ReviewPage>
  );
}
