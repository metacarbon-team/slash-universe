// Shared by the Internal app pages in the design system space: the nav (built
// from the entries), the page frame, and the parts of a DSDS entry a page
// shows (guidelines, traits, anatomy). Everything is read from the entries;
// nothing is hand-copied.

import Link from "next/link";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import { Badge, manifest, PageHeader } from "@slash-universe/internal-app";
import { ThemeSwitcher } from "./theme-switcher";

type Item = { id?: string; level?: string; statement?: string; term?: string; definition?: string };

export type Entry = {
  id: string;
  kind: string;
  name: string;
  description: string;
  file: string;
  metadata?: { version?: string; status?: { status: string }; tags?: string[] };
  sections?: Array<{ kind: string; for: "all" | "human" | "agent"; context?: string; title?: string; items?: Item[] }>;
  traits?: Array<{
    id: string;
    name?: string;
    kind: "enum" | "boolean";
    traitType: "variant" | "state";
    description: string;
    values?: Array<{ id: string; description: string }>;
  }>;
  sourceFiles?: Array<{ platform: string; file: string }>;
  imports?: Array<{ platform: string; code: string }>;
  refs?: Array<{ href?: string; rel?: string }>;
};

export const entries: Entry[] = manifest.files.flatMap((f) => (f.doc.entries as unknown as Entry[]).map((e) => ({ ...e, file: f.path })));
export const byId = new Map(entries.map((e) => [e.id, e]));
export const system = entries.find((e) => e.kind === "system")!;

// ---- Where each entry lives -----------------------------------------------------------

export const BASE = "/design-systems/internal-app";

export type Group = "foundations" | "components" | "patterns";
export const GROUP_NAME: Record<Group, string> = { foundations: "Foundations", components: "Components", patterns: "Patterns" };

/** Foundations in reading order; components and patterns alphabetically, like the drafts. */
const FOUNDATIONS = ["color", "typography", "space", "size", "radius", "material", "motion", "icons"];
const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name);

export const GROUPS: Record<Group, Entry[]> = {
  foundations: FOUNDATIONS.map((id) => byId.get(id)!).filter(Boolean),
  components: entries.filter((e) => e.kind === "component").sort(byName),
  patterns: entries.filter((e) => e.kind === "entry" && e.metadata?.tags?.includes("pattern")).sort(byName),
};

export const hrefFor = (group: Group, id: string) => `${BASE}/${group}/${id}`;

/** The sidebar's nav, as plain data so a client component can mark the current page. */
export type NavGroup = { label: string; items: Array<{ name: string; href: string }> };
export const NAV: NavGroup[] = [
  { label: "Getting started", items: [{ name: "Overview", href: BASE }] },
  ...(Object.keys(GROUPS) as Group[]).map((g) => ({
    label: GROUP_NAME[g],
    items: GROUPS[g].map((e) => ({ name: e.name, href: hrefFor(g, e.id) })),
  })),
];

// ---- Page frame -----------------------------------------------------------------------

const STATUS_DOT: Record<string, "success" | "warning" | "danger" | "info"> = {
  stable: "success",
  experimental: "warning",
  draft: "info",
  deprecated: "danger",
};

/** A status and the system version, for the page header. */
export function StatusMeta({ entry }: { entry: Entry }) {
  const status = entry.metadata?.status?.status ?? system.metadata?.status?.status ?? "experimental";
  return (
    <>
      <Badge dot={STATUS_DOT[status] ?? "info"}>{status}</Badge>
      <Meta>v{system.metadata?.version}</Meta>
    </>
  );
}

/** A page in the main panel: the page header, then content that scrolls under it. */
export function ReviewPage({
  title,
  group,
  meta,
  children,
}: {
  title: string;
  group?: Group;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  const crumbs = [
    <Link key="system" href={BASE}>
      {system.name}
    </Link>,
    ...(group ? [<span key="group">{GROUP_NAME[group]}</span>] : []),
  ];
  return (
    <>
      <PageHeader
        title={title}
        breadcrumbs={title === system.name ? undefined : crumbs}
        meta={meta}
        actions={<ThemeSwitcher />}
        className="border-b border-divider-primary"
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-240 flex-col gap-10 px-8 pt-8 pb-24">{children}</div>
      </div>
    </>
  );
}

/** A titled part of an entry page. */
export function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3">
      <h2 className="text-heading-18-semibold">{title}</h2>
      {children}
    </section>
  );
}

// ---- Entry parts ----------------------------------------------------------------------

/** Inline `code` in DSDS markdown. */
export function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded-xs bg-selected px-1 text-mono-label-12">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-mono-label-12 text-tertiary">{children}</span>;
}

/** The kind and id above an entry's description. */
export function KindLine({ entry }: { entry: Entry }) {
  const kind = entry.metadata?.tags?.includes("pattern") ? "pattern" : entry.kind;
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-xs bg-selected px-1.5 text-mono-label-12 text-secondary">{kind}</span>
      <Meta>id: {entry.id}</Meta>
    </div>
  );
}

const LEVEL: Record<string, string> = {
  must: "bg-inverse-primary text-inverse-primary",
  should: "bg-muted text-primary",
  may: "border border-tertiary text-secondary",
  "should-not": "bg-muted text-danger",
  "must-not": "border border-tertiary text-danger",
};

export function Guidelines({ entry }: { entry: Entry }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "guidelines");
  if (!sections.length) return null;
  return (
    <div className="flex flex-col rounded-sm border border-tertiary">
      {sections.flatMap((section, si) =>
        (section.items ?? []).map((item, ii) => (
          <div
            key={`${si}-${ii}`}
            className={`grid grid-cols-[88px_1fr] items-baseline gap-3 border-b border-divider-secondary px-3 py-2.5 last:border-b-0 ${
              section.for === "agent" ? "bg-secondary" : ""
            }`}
          >
            <span className="flex">
              {section.for === "agent" ? (
                <span className="flex items-center gap-1 text-label-12 text-secondary">
                  <Sparkle className="size-icon-sm" />
                  Agent
                </span>
              ) : (
                <span className={`rounded-xs px-1.5 text-mono-label-12 ${LEVEL[item.level ?? "may"]}`}>{item.level}</span>
              )}
            </span>
            <span className={section.for === "agent" ? "text-secondary" : ""}>
              <Text>{item.statement ?? ""}</Text>
            </span>
          </div>
        )),
      )}
    </div>
  );
}

/**
 * An entry's traits as a text tree, variants first:
 *   button
 *   ├─ variant      default · cta · ghost · danger · danger-bold
 *   └─ states       hover · pressed · focus · disabled · loading
 */
export function TraitTree({ entry }: { entry: Entry }) {
  const traits = entry.traits ?? [];
  const enums = traits.filter((t) => t.kind === "enum");
  const options = traits.filter((t) => t.kind === "boolean" && t.traitType === "variant");
  const states = traits.filter((t) => t.kind === "boolean" && t.traitType === "state");
  const rows: Array<{ label: string; values: string[] }> = [
    ...enums.map((t) => ({ label: (t.name ?? t.id).toLowerCase(), values: (t.values ?? []).map((v) => v.id) })),
    ...(options.length ? [{ label: "options", values: options.map((t) => (t.name ?? t.id).toLowerCase()) }] : []),
    ...(states.length ? [{ label: "states", values: states.map((t) => (t.name ?? t.id).toLowerCase()) }] : []),
  ];
  if (!rows.length) return null;
  return (
    <div className="flex flex-col text-mono-body-13">
      <span className="text-primary">{entry.id}</span>
      {rows.map((row, i) => (
        <div key={row.label} className="grid grid-cols-[28px_120px_1fr] items-baseline">
          <span aria-hidden className="text-tertiary">
            {i === rows.length - 1 ? "└─" : "├─"}
          </span>
          <span className="text-secondary">{row.label}</span>
          <span className="text-primary">{row.values.join(" · ")}</span>
        </div>
      ))}
    </div>
  );
}

/** The anatomy definitions, as a two-column list. */
export function Anatomy({ entry }: { entry: Entry }) {
  const section = (entry.sections ?? []).find((s) => s.kind === "definitions" && s.context === "anatomy");
  if (!section?.items?.length) return null;
  return (
    <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-2">
      {section.items.map((item) => (
        <div key={item.term} className="contents">
          <dt className="text-label-13-medium text-primary">{item.term}</dt>
          <dd className="text-body-13 text-secondary">
            <Text>{item.definition ?? ""}</Text>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The DSDS file and the source files an entry points at. */
export function Files({ entry }: { entry: Entry }) {
  const sources = [
    ...(entry.sourceFiles ?? []).map((s) => s.file),
    ...(entry.refs ?? []).filter((r) => r.rel === "source" && r.href?.startsWith(".")).map((r) => r.href!),
  ];
  return (
    <div className="flex flex-col">
      <Meta>{entry.file}</Meta>
      {sources.map((s) => (
        <Meta key={s}>{s.replace(/^(\.\.\/)+/, "")}</Meta>
      ))}
    </div>
  );
}
