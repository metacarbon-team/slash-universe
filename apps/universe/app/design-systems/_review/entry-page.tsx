// One component or pattern on its own page, for any system: what it is, how to import it, the
// playground, the examples as sections of their own, its spec tree and anatomy, its rules, its changelog and
// its files. Each system brings its own playground and examples: Internal app draws its components
// in the page, every other system in a frame (see frame/).
//
// A pattern whose rules come in topics, like New component, a guide to building the system rather
// than a piece of it, has no playground: its principles and concepts, its anatomy, a part per
// topic with its trees, examples and rules, and its checklist at the end.

import type { ReactNode } from "react";
import { CodeBlock, PlaygroundHeadings, SpecTree, TableOfContents } from "@slash-universe/internal-app";
import {
  Anatomy,
  AnatomyPart,
  COLUMN,
  HEADING,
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
      <ReviewPage title={entry.name} group={group} entry={entry} meta={<StatusMeta entry={entry} />} aside={<TableOfContents scope="#review-content" />}>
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
    <ReviewPage
      title={entry.name}
      group={group}
      entry={entry}
      meta={<StatusMeta entry={entry} />}
      rail={<TableOfContents appearance="lines" scope="#review-content" />}
    >
      {/* The intro, headings and reading parts keep a centred text column; the playground, the
          example canvases and the spec tree take the page's full width under their headings. */}
      <div className={COLUMN}>{intro}</div>
      {/* Two levels of headings: the entry's name, then the page's sections. The playground's own
          title goes, since this section names it, and each example canvas's title and description
          become a section of the page, beside Playground and Spec tree (see PlaygroundHeadings).
          A system's examples come in a column of canvases; it gives way, so they're spaced like the
          page's other sections. */}
      <PlaygroundHeadings className={HEADING}>
        {playground ? (
          <Part id="playground" title="Playground" layout="wide">
            {playground}
          </Part>
        ) : null}
        {examples ? <div className="contents [&>div.flex-col.gap-6]:contents">{examples}</div> : null}
      </PlaygroundHeadings>
      {spec ? (
        <Part id="spec-tree" title="Spec tree" description={spec.description} layout="wide">
          <SpecTree tree={spec.tree} lanes={spec.lanes} />
        </Part>
      ) : null}
      <Part id="anatomy" title="Anatomy" layout="column">
        <Anatomy entry={entry} />
      </Part>
      {/* A pattern's flow, like a table of records' find, sort, pick and act. */}
      <Steps entry={entry} layout="column" />
      <Part id="guidelines" title="Guidelines" layout="column">
        <Guidelines entry={entry} linkFor={review.linkFor} />
      </Part>
      {origin && note ? (
        <Part id="origin" title={origin.title} description={origin.description} layout="column">
          <p className="max-w-170 text-body-14 text-secondary">
            <Text>{note}</Text>
          </p>
        </Part>
      ) : null}
      <Part id="changelog" title="Changelog" layout="column">
        <History entry={entry} />
      </Part>
      <div className={COLUMN}>
        <Files entry={entry} />
      </div>
    </ReviewPage>
  );
}
