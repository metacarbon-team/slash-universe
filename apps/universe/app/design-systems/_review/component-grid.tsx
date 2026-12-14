// A design system's components page: every component as a card, with its name, what it is in a
// line, and a small preview on a canvas. The name is the card's link and covers the whole card, so
// a preview's own controls never sit inside a link; previews are inert, for looking only. Each
// system passes its own previews; one without them shows each component's initial.

import Link from "next/link";
import type { ReactNode } from "react";
import type { Entry } from "./review";

/** An entry's description up to its first full stop: what it is, in a line. */
const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

function Initial({ name }: { name: string }) {
  return <span className="text-heading-32-medium text-tertiary">{name[0]}</span>;
}

export function ComponentGrid({
  entries,
  hrefFor,
  preview,
}: {
  entries: Entry[];
  hrefFor: (id: string) => string;
  /** What a component's canvas shows. Drawn small, inert, in the middle of the canvas. Gets the
   *  component's initial, for one without a preview yet. */
  preview?: (id: string, initial: ReactNode) => ReactNode;
}) {
  return (
    // Columns of at least 16rem, at most four: a card is never narrower than a quarter of the row,
    // less the gaps, so wide screens stretch the cards instead of adding a fifth column.
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(max(16rem,calc((100%-3rem)/4)),1fr))] gap-4">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="group relative flex flex-col overflow-hidden rounded-md bg-primary material-small transition-shadow hover:material-medium has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus has-[a:focus-visible]:outline-solid"
        >
          <div className="flex flex-col gap-0.5 px-4 py-3">
            <Link href={hrefFor(entry.id)} className="text-label-14-medium outline-none after:absolute after:inset-0 after:z-10">
              {entry.name}
            </Link>
            <p className="line-clamp-2 min-h-10 text-body-13 text-secondary">{firstSentence(entry.description)}</p>
          </div>
          <div
            inert
            className="flex h-48 items-center justify-center overflow-hidden border-t border-divider-secondary bg-primary bg-[radial-gradient(var(--border-color-divider-secondary)_1px,transparent_1px)] bg-size-[16px_16px] p-4"
          >
            {preview ? preview(entry.id, <Initial name={entry.name} />) : <Initial name={entry.name} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
