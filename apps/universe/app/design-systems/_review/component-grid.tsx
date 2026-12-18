// A design system's components page: every component as a card, under its kind (actions, forms,
// overlays…), with its name, what it is in a line, and a small preview on a canvas. The name is the card's link and covers the whole card, so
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

type GridProps = {
  entries: Entry[];
  hrefFor: (id: string) => string;
  /** What a component's canvas shows. Drawn small, inert, in the middle of the canvas. Gets the
   *  component's initial, for one without a preview yet. */
  preview?: (id: string, initial: ReactNode) => ReactNode;
  /** The canvas components, in reading order. They leave their kinds and go last, under Canvas. */
  canvas?: Entry[];
};

/** The kinds a component's `metadata.group` names, in the order the page shows them. */
const KINDS: Array<{ id: string; title: string; description: string }> = [
  { id: "action", title: "Actions", description: "Start something: buttons and the controls built from them." },
  { id: "form", title: "Forms", description: "Take input: fields, pickers and choices." },
  { id: "overlay", title: "Overlays", description: "Open above the page: dialogs, drawers, menus and popups." },
  { id: "navigation", title: "Navigation", description: "Find your way: the page's frame, its header, tabs and trails." },
  { id: "feedback", title: "Feedback", description: "Say what's happening: messages, progress and empty places." },
  { id: "display", title: "Display", description: "Show records and their details: tables, lists, labels and people." },
];

/**
 * Every component, under its kind (its entry's `metadata.group`), each kind alphabetical. A
 * component without a kind goes under Other; with no kinds at all, it's one grid. Canvas
 * components go last, under Canvas, in the order they're given.
 */
export function ComponentGrid(props: GridProps) {
  const { canvas = [] } = props;
  const onCanvas = new Set(canvas.map((e) => e.id));
  const entries = props.entries.filter((e) => !onCanvas.has(e.id));
  const groupOf = (e: Entry) => e.metadata?.group;
  if (!canvas.length && !entries.some(groupOf)) return <Cards {...props} />;
  const known = new Set(KINDS.map((k) => k.id));
  const sections = [
    ...KINDS.map((k) => ({ ...k, entries: entries.filter((e) => groupOf(e) === k.id) })),
    { id: "other", title: "Other", description: "", entries: entries.filter((e) => !known.has(groupOf(e) ?? "")) },
    { id: "canvas", title: "Canvas", description: "Make up a canvas: its frames and comments on the board, and the toolbar and panels around it.", entries: canvas },
  ].filter((s) => s.entries.length);
  return (
    <div className="flex flex-col gap-10">
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`kind-${s.id}`} className="flex scroll-mt-6 flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id={`kind-${s.id}`} className="text-heading-18-semibold">
              {s.title} <span className="text-tertiary">{s.entries.length}</span>
            </h2>
            {s.description ? <p className="text-body-14 text-secondary">{s.description}</p> : null}
          </div>
          <Cards {...props} entries={s.entries} />
        </section>
      ))}
    </div>
  );
}

function Cards({ entries, hrefFor, preview }: GridProps) {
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
