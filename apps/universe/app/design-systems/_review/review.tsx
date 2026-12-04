// The review pages of the design system space, for any system: the nav (built from the system's
// entries), the page frame, and the parts of a DSDS entry a page shows (guidelines, definitions,
// spec tree, anatomy). Each system's route tree makes its own with makeReview(); everything is read
// from the entries, nothing is hand-copied. The pages themselves are Internal app, whatever system
// they show.

import Link from "next/link";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import { Badge, Breadcrumb, PageHeader, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, type SpecTreeNode } from "@slash-universe/internal-app";
import { ThemeSwitcher } from "../internal-app/_review/theme-switcher";

type Pointer = { to?: string; href?: string; rel?: string; role?: string };

type Item = {
  id?: string;
  level?: string;
  statement?: string;
  term?: string;
  definition?: string;
  /** A step's. */
  title?: string;
  description?: string;
  /** Other entries' rules this one relates to. */
  refs?: Pointer[];
  /** The outside standard it follows, like a WCAG criterion. */
  evidence?: Pointer[];
};

type Section = { kind: string; for: "all" | "human" | "agent"; context?: string; title?: string; description?: string; items?: Item[] };

export type Entry = {
  id: string;
  kind: string;
  name: string;
  description: string;
  file: string;
  metadata?: { version?: string; status?: { status: string }; tags?: string[] };
  sections?: Section[];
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

export type Group = "guides" | "foundations" | "components" | "patterns";
/** Guides, like New component, sit under Getting started, with the overview and the changelog. */
export const GROUP_NAME: Record<Group, string> = { guides: "Getting started", foundations: "Foundations", components: "Components", patterns: "Patterns" };
/** What's in a system, as its overview and its sidebar list it. Guides are about building it, not in it. */
export const CONTENTS: Group[] = ["foundations", "components", "patterns"];

/** The sidebar's nav, as plain data so a client component can mark the current page. */
export type NavGroup = { label: string; items: Array<{ name: string; href: string }> };

type ManifestLike = { files: Array<{ path: string; doc: { entries: unknown[] } }> };

const STATUS_DOT: Record<string, "success" | "warning" | "danger" | "info"> = {
  stable: "success",
  experimental: "warning",
  draft: "info",
  deprecated: "danger",
};

/**
 * One system's review: its entries, where each lives, the sidebar's nav, and the page frame.
 * `foundations` is the reading order of its foundations; components and patterns go alphabetically.
 */
export function makeReview({ manifest, base, foundations }: { manifest: ManifestLike; base: string; foundations: string[] }) {
  const entries: Entry[] = manifest.files.flatMap((f) => (f.doc.entries as unknown as Entry[]).map((e) => ({ ...e, file: f.path })));
  const byId = new Map(entries.map((e) => [e.id, e]));
  const system = entries.find((e) => e.kind === "system")!;
  const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name);

  const GROUPS: Record<Group, Entry[]> = {
    guides: entries.filter((e) => e.kind === "entry" && e.metadata?.tags?.includes("guide")).sort(byName),
    foundations: foundations.map((id) => byId.get(id)!).filter(Boolean),
    components: entries.filter((e) => e.kind === "component").sort(byName),
    patterns: entries.filter((e) => e.kind === "entry" && e.metadata?.tags?.includes("pattern")).sort(byName),
  };

  const hrefFor = (group: Group, id: string) => `${base}/${group}/${id}`;
  const CHANGELOG_HREF = `${base}/changelog`;

  /**
   * Where a pointer like `input#visible-label` goes: the entry's page, at its guidelines when it
   * names a rule. Null for an entry without a page of its own, like a token.
   */
  const linkFor = (to: string): { name: string; href: string } | null => {
    const [id, item] = to.split("#");
    const entry = byId.get(id);
    const group = (Object.keys(GROUPS) as Group[]).find((g) => GROUPS[g].some((e) => e.id === id));
    if (!entry || !group) return null;
    return { name: entry.name, href: `${hrefFor(group, id)}${item ? "#guidelines" : ""}` };
  };

  // A group with nothing in it yet has no section.
  const NAV: NavGroup[] = [
    {
      label: GROUP_NAME.guides,
      items: [
        { name: "Overview", href: base },
        { name: "Changelog", href: CHANGELOG_HREF },
        ...GROUPS.guides.map((e) => ({ name: e.name, href: hrefFor("guides", e.id) })),
      ],
    },
    ...CONTENTS.filter((g) => GROUPS[g].length).map((g) => ({
      label: GROUP_NAME[g],
      items: GROUPS[g].map((e) => ({ name: e.name, href: hrefFor(g, e.id) })),
    })),
  ];

  /** The system version, linking to its changelog. */
  function VersionMeta() {
    return (
      <Link href={CHANGELOG_HREF} className="text-mono-label-12 text-tertiary transition hover:text-primary">
        v{system.metadata?.version}
      </Link>
    );
  }

  /** A status and the system version, for the page header. The version opens the changelog. */
  function StatusMeta({ entry }: { entry: Entry }) {
    const status = entry.metadata?.status?.status ?? system.metadata?.status?.status ?? "experimental";
    return (
      <>
        <Badge dot={STATUS_DOT[status] ?? "info"}>{status}</Badge>
        <VersionMeta />
      </>
    );
  }

  /** A page in the main panel: the page header, then content that scrolls under it. */
  function ReviewPage({ title, group, meta, children }: { title: string; group?: Group; meta?: React.ReactNode; children: React.ReactNode }) {
    const crumbs = [
      <Breadcrumb key="system" render={<Link href={base} />}>
        {system.name}
      </Breadcrumb>,
      ...(group ? [<Breadcrumb key="group">{GROUP_NAME[group]}</Breadcrumb>] : []),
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

  return { entries, byId, system, BASE: base, GROUPS, NAV, hrefFor, linkFor, CHANGELOG_HREF, VersionMeta, StatusMeta, ReviewPage };
}

export type Review = ReturnType<typeof makeReview>;

// ---- Entry parts ----------------------------------------------------------------------

/** A titled part of an entry page, with an optional line under the title. */
export function Part({ id, title, description, children }: { id: string; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-18-semibold">{title}</h2>
        {description ? (
          <p className="max-w-170 text-body-14 text-secondary">
            <Text>{description}</Text>
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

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
  const tags = entry.metadata?.tags ?? [];
  const kind = tags.includes("pattern") ? "pattern" : tags.includes("guide") ? "guide" : entry.kind;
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

/** The order people's rules show in: the strictest first. */
const LEVEL_ORDER = ["must", "must-not", "should", "should-not", "may"];
const levelRank = (level?: string) => {
  const i = LEVEL_ORDER.indexOf(level ?? "may");
  return i === -1 ? LEVEL_ORDER.length : i;
};

/** Where a pointer to another entry goes; a review's `linkFor`. */
type LinkFor = (to: string) => { name: string; href: string } | null;

/**
 * Guidelines as a framed table: people's rules by level (must, must-not,
 * should, should-not, may; written order within a level), then every agent
 * rule below them in written order, muted, with dashed dividers. With
 * `linkFor`, a rule's refs to other entries' rules link to their pages.
 */
export function Guidelines({ entry, linkFor }: { entry: Entry; linkFor?: LinkFor }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "guidelines");
  if (!sections.length) return null;
  return <GuidelinesTable label="Guidelines" sections={sections} linkFor={linkFor} />;
}

/**
 * A guide's guidelines, a part per topic. A topic is every guidelines section with the same title,
 * the one for people and the one for agents, in the order they're written; the people's section
 * gives the part its description.
 */
export function GuideTopics({ entry, linkFor }: { entry: Entry; linkFor?: LinkFor }) {
  const topics = new Map<string, Section[]>();
  for (const s of entry.sections ?? []) {
    if (s.kind !== "guidelines") continue;
    const title = s.title ?? "Guidelines";
    topics.set(title, [...(topics.get(title) ?? []), s]);
  }
  return (
    <>
      {[...topics].map(([title, sections]) => (
        <Part
          key={title}
          id={title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
          title={title}
          description={(sections.find((s) => s.for !== "agent") ?? sections[0]).description}
        >
          <GuidelinesTable label={title} sections={sections} linkFor={linkFor} />
        </Part>
      ))}
    </>
  );
}

/** Under a rule: the other entries' rules it relates to, and the standards it follows. */
function Sources({ item, linkFor }: { item: Item; linkFor?: LinkFor }) {
  const links = new Map<string, string>();
  for (const ref of item.refs ?? []) {
    const link = ref.to && linkFor ? linkFor(ref.to) : null;
    if (link) links.set(link.href, link.name);
  }
  const standards = (item.evidence ?? []).filter((e) => e.href);
  if (!links.size && !standards.length) return null;
  const link = "text-secondary transition hover:text-primary";
  return (
    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-label-12 text-tertiary">
      See
      {[...links].map(([href, name]) => (
        <Link key={href} href={href} className={link}>
          {name}
        </Link>
      ))}
      {standards.map((e) => (
        <a key={e.href} href={e.href} target="_blank" rel="noreferrer" className={link}>
          {e.role ?? e.href}
        </a>
      ))}
    </span>
  );
}

function GuidelinesTable({ label, sections, linkFor }: { label: string; sections: Section[]; linkFor?: LinkFor }) {
  type Row = { key: string; item: Item; agent: boolean };
  const people: Row[] = [];
  const agents: Row[] = [];
  sections.forEach((s, si) => (s.items ?? []).forEach((item, ii) => (s.for === "agent" ? agents : people).push({ key: `${si}-${ii}`, item, agent: s.for === "agent" })));
  people.sort((a, b) => levelRank(a.item.level) - levelRank(b.item.level));
  const rows = [...people, ...agents];
  return (
    <Table aria-label={label} frame verticalAlign="baseline">
      <TableHeader muted>
        <TableColumn className="w-28">Level</TableColumn>
        <TableColumn isRowHeader>How to use</TableColumn>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key} id={row.key} muted={row.agent} dashed={row.agent}>
            <TableCell>
              {row.agent ? (
                <span className="inline-flex items-center gap-1 text-label-12 text-secondary">
                  <Sparkle aria-hidden className="size-icon-sm" />
                  Agent
                </span>
              ) : (
                <span className={`rounded-xs px-1.5 text-mono-label-12 whitespace-nowrap ${LEVEL[row.item.level ?? "may"]}`}>{row.item.level}</span>
              )}
            </TableCell>
            <TableCell className="text-body-14">
              <Text>{row.item.statement ?? ""}</Text>
              <Sources item={row.item} linkFor={linkFor} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * An entry's steps sections, like a guide's checklist: each step numbered, its title beside what
 * it does or what done looks like, in a framed table like the anatomy.
 */
export function Steps({ entry }: { entry: Entry }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "steps" && s.items?.length);
  return (
    <>
      {sections.map((s, i) => (
        <Part key={i} id={`steps-${i}`} title={s.title ?? "Steps"} description={s.description}>
          <Table aria-label={s.title ?? "Steps"} frame verticalAlign="baseline">
            <TableHeader visuallyHidden>
              <TableColumn>Step</TableColumn>
              <TableColumn isRowHeader>What</TableColumn>
              <TableColumn>Done when</TableColumn>
            </TableHeader>
            <TableBody>
              {s.items!.map((item, n) => (
                <TableRow key={n} id={String(n)}>
                  <TableCell className="w-10 text-mono-label-12 text-tertiary">{n + 1}</TableCell>
                  <TableCell className="w-40 text-label-14-medium">
                    <Text>{item.title ?? ""}</Text>
                  </TableCell>
                  <TableCell className="text-body-14 text-secondary">
                    <Text>{item.description ?? ""}</Text>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Part>
      ))}
    </>
  );
}

/** A case or branch in an entry's slash.spec-tree section. ds:check keeps the shape. */
type SpecItem = { label: string; items?: SpecItem[]; example?: string; check?: string | { href: string }; none?: boolean };

/** The anchor of an example canvas on an entry's page, for a spec tree's example links. */
export const exampleAnchor = (id: string) => `example-${id}`;

export const SPEC_LANES = ["Example", "Check"];

/**
 * An entry's spec tree. From its slash.spec-tree section when it has one, with
 * Example and Check lanes: an example links to its canvas on the page, and a
 * check is a test file. Otherwise from its traits, without lanes: a branch per
 * enum with its values, then the on-or-off options, then the states.
 */
export function specTreeFor(entry: Entry): { tree: SpecTreeNode; lanes?: string[]; description?: string } | null {
  const section = entry.sections?.find((s) => s.kind === "slash.spec-tree");
  if (section) {
    const toNode = (item: SpecItem): SpecTreeNode =>
      item.items?.length
        ? { label: item.label, children: item.items.map(toNode) }
        : { label: item.label, none: item.none, coverage: [item.example ? `#${exampleAnchor(item.example)}` : false, Boolean(item.check)] };
    const items = (section.items ?? []) as unknown as SpecItem[];
    return { tree: { label: entry.name, children: items.map(toNode) }, lanes: SPEC_LANES, description: section.description };
  }

  const traits = entry.traits ?? [];
  const nameOf = (t: { id: string; name?: string }) => t.name ?? t.id;
  const enums = traits.filter((t) => t.kind === "enum");
  const options = traits.filter((t) => t.kind === "boolean" && t.traitType === "variant");
  const states = traits.filter((t) => t.kind === "boolean" && t.traitType === "state");
  const children: SpecTreeNode[] = [
    ...enums.map((t) => ({ label: nameOf(t), children: (t.values ?? []).map((v) => ({ label: v.id })) })),
    ...(options.length ? [{ label: "Options", children: options.map((t) => ({ label: nameOf(t) })) }] : []),
    ...(states.length ? [{ label: "States", children: states.map((t) => ({ label: nameOf(t) })) }] : []),
  ];
  return children.length ? { tree: { label: entry.name, children } } : null;
}

/** Terms beside what they mean, as a framed table with no visible header. */
function DefinitionTable({ label, items }: { label: string; items: Item[] }) {
  return (
    <Table aria-label={label} frame verticalAlign="baseline">
      <TableHeader visuallyHidden>
        <TableColumn isRowHeader>Term</TableColumn>
        <TableColumn>What it is</TableColumn>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.term} id={item.term}>
            <TableCell className="w-40 text-label-14-medium">{item.term}</TableCell>
            <TableCell className="text-body-14 text-secondary">
              <Text>{item.definition ?? ""}</Text>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** The anatomy as a framed table: each part beside what it is, with no visible header. */
export function Anatomy({ entry }: { entry: Entry }) {
  const section = (entry.sections ?? []).find((s) => s.kind === "definitions" && s.context === "anatomy");
  if (!section?.items?.length) return null;
  return <DefinitionTable label="Anatomy" items={section.items} />;
}

/** An entry's other definitions sections, like a foundation's "How a class is built", each a part of the page. */
export function Definitions({ entry }: { entry: Entry }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "definitions" && s.context !== "anatomy" && s.items?.length);
  return (
    <>
      {sections.map((s, i) => (
        <Part key={i} id={`definitions-${i}`} title={s.title ?? "Definitions"} description={s.description}>
          <DefinitionTable label={s.title ?? "Definitions"} items={s.items!} />
        </Part>
      ))}
    </>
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
