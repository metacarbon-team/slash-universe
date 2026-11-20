// Internal app components and patterns, for design review. Each section reads
// its DSDS entry (description, traits, anatomy, guidelines, source files) and
// shows the live component in its variants and states.

import type { Metadata } from "next";
import { manifest } from "@slash-universe/internal-app";
import { Anatomy, byId, Guidelines, KindLine, Meta, ReviewFrame, system, Text, TraitTree, type Entry } from "../_review/entry";
import { Specimen } from "./specimens";

export const metadata: Metadata = { title: "Components · Internal app" };

const COMPONENTS = [
  "button",
  "icon-button",
  "avatar",
  "badge",
  "input",
  "field",
  "select",
  "menu",
  "popover",
  "dialog",
  "tooltip",
  "tabs",
  "segmented-control",
  "table",
  "code-block",
  "empty-state",
] as const;
const PATTERNS = ["app-shell", "page-header"] as const;

const components = COMPONENTS.map((id) => byId.get(id)!);
const patterns = PATTERNS.map((id) => byId.get(id)!);

// The button entry as it's written, for the code block specimen.
const buttonYaml = manifest.files.find((f) => f.path.endsWith("components/button.dsds.yaml"))?.yaml ?? "";
const excerpt = buttonYaml.split("\n").slice(4, 24).join("\n");

const sources = (e: Entry) => [
  ...(e.sourceFiles ?? []).map((s) => s.file),
  ...(e.refs ?? []).filter((r) => r.rel === "source" && r.href?.startsWith(".")).map((r) => r.href!),
];

function Section({ entry }: { entry: Entry }) {
  return (
    <section id={entry.id} className="flex scroll-mt-16 flex-col gap-4">
      <KindLine entry={entry} />
      <h2 className="text-heading-20-semibold">{entry.name}</h2>
      <p className="max-w-170 text-secondary">
        <Text>{entry.description}</Text>
      </p>
      <div className="rounded-md bg-primary p-6 material-small">
        <Specimen id={entry.id} yaml={excerpt} />
      </div>
      <div className="grid gap-8 pt-2 xl:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h3 className="text-label-13-medium text-tertiary">{entry.traits ? "Traits" : "Parts"}</h3>
          {entry.traits ? <TraitTree entry={entry} /> : <Anatomy entry={entry} />}
        </div>
        {entry.traits ? (
          <div className="flex flex-col gap-3">
            <h3 className="text-label-13-medium text-tertiary">Anatomy</h3>
            <Anatomy entry={entry} />
          </div>
        ) : null}
      </div>
      <Guidelines entry={entry} />
      <div className="flex flex-col">
        <Meta>{entry.file}</Meta>
        {sources(entry).map((s) => (
          <Meta key={s}>{s.replace(/^(\.\.\/)+/, "")}</Meta>
        ))}
      </div>
    </section>
  );
}

function OnThisPage() {
  const group = (label: string, list: Entry[]) => (
    <div className="flex flex-col gap-1">
      <span className="pb-1 text-label-12 text-tertiary">{label}</span>
      {list.map((e) => (
        <a key={e.id} href={`#${e.id}`} className="text-label-13 text-secondary transition hover:text-primary">
          {e.name}
        </a>
      ))}
    </div>
  );
  return (
    <nav aria-label="On this page" className="sticky top-20 flex flex-col gap-6 self-start">
      {group("Components", components)}
      {group("Patterns", patterns)}
    </nav>
  );
}

export default function ComponentsPage() {
  return (
    <ReviewFrame page="components">
      <div className="mx-auto flex w-full max-w-300 gap-12 px-8 pt-12 pb-24">
        <div className="flex min-w-0 flex-1 flex-col gap-16">
          <section className="flex flex-col gap-3">
            <KindLine entry={system} />
            <h1 className="text-heading-28-semibold">Components</h1>
            <p className="max-w-170 text-body-16 text-secondary">
              {components.length} components and {patterns.length} patterns for the shell. Each one reads its DSDS entry; the examples are the live
              components, so hover, press, tab through and open them. Switch the theme in the top bar.
            </p>
          </section>
          {components.map((e) => (
            <Section key={e.id} entry={e} />
          ))}
          <h2 className="border-t border-divider-primary pt-12 text-heading-24-semibold">Patterns</h2>
          {patterns.map((e) => (
            <Section key={e.id} entry={e} />
          ))}
        </div>
        <div className="w-40 shrink-0">
          <OnThisPage />
        </div>
      </div>
    </ReviewFrame>
  );
}
