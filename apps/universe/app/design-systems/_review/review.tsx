// The review pages of the design system space, for any system: the nav (built from the system's
// entries), the page frame, and the parts of a DSDS entry a page shows (guidelines, definitions,
// spec tree, anatomy). Each system's route tree makes its own with makeReview(); everything is read
// from the entries, nothing is hand-copied. The pages themselves are Internal app, whatever system
// they show.

import Link from "next/link";
import type { ReactNode } from "react";
import { Check, Sparkle, X } from "@phosphor-icons/react/dist/ssr";
import {
  Badge,
  Breadcrumb,
  cn,
  CodeBlock,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  type CodeBlockProps,
  type SpecTreeNode,
} from "@slash-universe/internal-app";
import { ThemeSwitcher } from "../internal-app/_review/theme-switcher";
import { SystemCrumb } from "./system-switcher";

type Pointer = { to?: string; href?: string; rel?: string; role?: string };

/** A rule's example. Its description is markdown, usually one fenced code block. */
type Example = { title?: string; description?: string };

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
  /** A rule's example: what to do, or for a must-not or should-not, what not to. */
  example?: Example;
};

/** A headed block of prose beside a section's items, like a decision tree. */
type Freeform = { title: string; body?: string };

type Section = {
  kind: string;
  for: "all" | "human" | "agent";
  context?: string;
  title?: string;
  description?: string;
  items?: Item[];
  freeform?: Freeform[];
};

export type Entry = {
  id: string;
  kind: string;
  name: string;
  description: string;
  file: string;
  metadata?: { version?: string; status?: { status: string }; tags?: string[]; aliases?: string[]; group?: string };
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

export type Group = "foundations" | "components" | "patterns";
export const GROUP_NAME: Record<Group, string> = { foundations: "Foundations", components: "Components", patterns: "Patterns" };

/** The sidebar's nav, as plain data so a client component can mark the current page. */
export type NavGroup = { label: string; items: Array<{ name: string; href: string }> };

type ManifestLike = { files: Array<{ path: string; doc: { entries: unknown[] } }> };

const STATUS_DOT: Record<string, "success" | "warning" | "danger" | "info"> = {
  stable: "success",
  experimental: "warning",
  draft: "info",
  deprecated: "danger",
};

/** The tag that files a component under Canvas: the parts of a canvas's board and its chrome. */
export const CANVAS_TAG = "canvas";

/**
 * One system's review: its entries, where each lives, the sidebar's nav, and the page frame.
 * `foundations` is the reading order of its foundations; components and patterns go alphabetically.
 * `canvas` is the reading order of the components tagged `canvas`; a tagged one it leaves out goes
 * after them, alphabetically. They keep their pages under components, but the sidebar lists them
 * in a Canvas section of their own instead of under Components.
 */
export function makeReview({ manifest, base, foundations, canvas = [] }: { manifest: ManifestLike; base: string; foundations: string[]; canvas?: string[] }) {
  const entries: Entry[] = manifest.files.flatMap((f) => (f.doc.entries as unknown as Entry[]).map((e) => ({ ...e, file: f.path })));
  const byId = new Map(entries.map((e) => [e.id, e]));
  const system = entries.find((e) => e.kind === "system")!;
  const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name);

  const GROUPS: Record<Group, Entry[]> = {
    foundations: foundations.map((id) => byId.get(id)!).filter(Boolean),
    components: entries.filter((e) => e.kind === "component").sort(byName),
    patterns: entries.filter((e) => e.kind === "entry" && e.metadata?.tags?.includes("pattern")).sort(byName),
  };

  const isCanvas = (e: Entry) => e.kind === "component" && !!e.metadata?.tags?.includes(CANVAS_TAG);
  const rank = (e: Entry) => (canvas.includes(e.id) ? canvas.indexOf(e.id) : canvas.length);
  /** The components tagged `canvas`, in reading order. Empty for a system without a canvas. */
  const CANVAS: Entry[] = GROUPS.components.filter(isCanvas).sort((a, b) => rank(a) - rank(b) || byName(a, b));

  const hrefFor = (group: Group, id: string) => `${base}/${group}/${id}`;
  const CHANGELOG_HREF = `${base}/changelog`;
  /** Every component as a card. Foundations and patterns have no page of their own yet. */
  const COMPONENTS_HREF = `${base}/components`;
  /** The canvas components, on the components page. */
  const CANVAS_HREF = `${COMPONENTS_HREF}#${CANVAS_TAG}`;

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
      label: "Getting started",
      items: [
        { name: "Overview", href: base },
        { name: "Changelog", href: CHANGELOG_HREF },
      ],
    },
    ...(Object.keys(GROUPS) as Group[])
      .filter((g) => GROUPS[g].length)
      .flatMap((g) => [
        {
          label: GROUP_NAME[g],
          items: [
            ...(g === "components" ? [{ name: "All components", href: COMPONENTS_HREF }] : []),
            ...GROUPS[g].filter((e) => !isCanvas(e)).map((e) => ({ name: e.name, href: hrefFor(g, e.id) })),
          ],
        },
        // Canvas sits right after Components, and only in a system that has canvas components.
        ...(g === "components" && CANVAS.length ? [{ label: "Canvas", items: CANVAS.map((e) => ({ name: e.name, href: hrefFor("components", e.id) })) }] : []),
      ]),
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

  /** A page in the main panel: the page header, then content that scrolls under it. Reading pages
   *  keep a line length; `wide` lets a grid, like the components page, fill the panel. */
  function ReviewPage({
    title,
    group,
    entry,
    meta,
    wide = false,
    aside,
    rail,
    children,
  }: {
    title: string;
    group?: Group;
    /** The entry the page is about. A canvas component's trail goes through Canvas. */
    entry?: Entry;
    meta?: React.ReactNode;
    wide?: boolean;
    /** A column to the right of the content that stays in view, like the page's table of contents. Hidden on narrow windows. */
    aside?: React.ReactNode;
    /** Floating at the right edge of the pane, centred down it, like the page's table of contents as lines. The content takes the pane's full width beside it. */
    rail?: React.ReactNode;
    children: React.ReactNode;
  }) {
    const crumbs = [
      <SystemCrumb key="system" href={base}>
        {system.name}
      </SystemCrumb>,
      ...(group === "components"
        ? [
            entry && isCanvas(entry) ? (
              <Breadcrumb key="group" render={<Link href={CANVAS_HREF} />}>
                Canvas
              </Breadcrumb>
            ) : (
              <Breadcrumb key="group" render={<Link href={COMPONENTS_HREF} />}>
                {GROUP_NAME[group]}
              </Breadcrumb>
            ),
          ]
        : group
          ? [<Breadcrumb key="group">{GROUP_NAME[group]}</Breadcrumb>]
          : []),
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
        {rail ? (
          <div className="relative flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="pt-8 pr-14 pb-24 pl-8">
                <div id="review-content" className="mx-auto flex w-full max-w-320 flex-col gap-16">
                  {children}
                </div>
              </div>
            </div>
            <div className="absolute top-1/2 right-3 hidden -translate-y-1/2 lg:block">{rail}</div>
          </div>
        ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {aside ? (
            <div className="mx-auto flex w-full max-w-300 gap-12 px-8 pt-8 pb-24">
              <div id="review-content" className="flex min-w-0 flex-1 flex-col gap-10">
                {children}
              </div>
              <aside className="sticky top-8 hidden w-44 shrink-0 self-start xl:block">{aside}</aside>
            </div>
          ) : (
            <div className={cn("mx-auto flex w-full flex-col gap-10 px-8 pt-8 pb-24", !wide && "max-w-240")}>{children}</div>
          )}
        </div>
        )}
      </>
    );
  }

  return { entries, byId, system, BASE: base, GROUPS, CANVAS, NAV, hrefFor, linkFor, CHANGELOG_HREF, COMPONENTS_HREF, CANVAS_HREF, VersionMeta, StatusMeta, ReviewPage };
}

export type Review = ReturnType<typeof makeReview>;

// ---- Entry parts ----------------------------------------------------------------------

/** The text column of a wide page: its intro, headings and reading parts, centred over the canvases. */
export const COLUMN = "mx-auto w-full max-w-170";

/** A section heading's block on a wide page: in the text column, 20px over what it heads. */
export const HEADING = `${COLUMN} pb-2`;

/**
 * A titled part of an entry page, with an optional line under the title. On a wide page, `column`
 * keeps the whole part in the centred text column, and `wide` keeps only its heading there, so a
 * canvas under it takes the full width.
 */
export function Part({
  id,
  title,
  description,
  layout,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  layout?: "column" | "wide";
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("flex scroll-mt-6 flex-col gap-3", layout === "column" && COLUMN)}>
      <div className={cn("flex flex-col gap-1", layout && "pb-2", layout === "wide" && COLUMN)}>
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

type Block = { kind: "text"; text: string } | { kind: "code"; code: string; language: NonNullable<CodeBlockProps["language"]> };

const LANGUAGES: Record<string, NonNullable<CodeBlockProps["language"]>> = {
  tsx: "tsx",
  ts: "tsx",
  jsx: "tsx",
  yaml: "yaml",
  yml: "yaml",
  shell: "shell",
  sh: "shell",
  bash: "shell",
};

/** DSDS markdown as blocks: paragraphs, split at blank lines, and fenced code. */
function blocksOf(markdown: string): Block[] {
  const blocks: Block[] = [];
  const text = (chunk: string) =>
    chunk
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach((p) => blocks.push({ kind: "text", text: p }));
  let last = 0;
  for (const m of markdown.matchAll(/```(\w*)\n([\s\S]*?)\n```/g)) {
    text(markdown.slice(last, m.index));
    blocks.push({ kind: "code", code: m[2], language: LANGUAGES[m[1]] ?? "text" });
    last = (m.index ?? 0) + m[0].length;
  }
  text(markdown.slice(last));
  return blocks;
}

/**
 * DSDS markdown: paragraphs with inline code, and each fenced block as a CodeBlock. The first
 * code block carries `title` in its header; with no code, the title is a line of its own. With
 * `fill`, a lone code block grows to the height of its row, so a do and a don't line up.
 */
function Markdown({ text, title, fill }: { text: string; title?: ReactNode; fill?: boolean }) {
  const blocks = blocksOf(text);
  const first = blocks.findIndex((b) => b.kind === "code");
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {title && first === -1 ? <div className="text-label-14-medium">{title}</div> : null}
      {blocks.map((b, i) =>
        b.kind === "text" ? (
          <p key={i} className="max-w-170 text-body-14 text-secondary">
            <Text>{b.text}</Text>
          </p>
        ) : (
          <CodeBlock
            key={i}
            language={b.language}
            code={b.code}
            title={i === first ? title : undefined}
            className={fill && blocks.length === 1 ? "flex-1" : undefined}
          />
        ),
      )}
    </div>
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
 * An entry's guidelines by topic. A topic is every guidelines section with the same title, the
 * one for people and the one for agents, in the order they're written. Most entries have one, How
 * to use (with React for agents beside it); a guide like New component has several.
 */
function topicsOf(entry: Entry) {
  const topics = new Map<string, Section[]>();
  for (const s of entry.sections ?? []) {
    if (s.kind !== "guidelines") continue;
    const title = s.title ?? "Guidelines";
    topics.set(title, [...(topics.get(title) ?? []), s]);
  }
  return topics;
}

/** True when an entry's rules for people come in more than one topic, so each gets a part of its own. */
export const hasTopics = (entry: Entry) => new Set((entry.sections ?? []).filter((s) => s.kind === "guidelines" && s.for !== "agent").map((s) => s.title)).size > 1;

/** A topic's or a part's id, from its title: `Parts and props` is `parts-and-props`. */
const slugOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * An entry's guidelines, a part per topic. Each part reads from the top down: the people's section
 * gives its description, then come its freeform blocks (a decision tree, say), the system's live
 * example for the topic, the rules' own examples as do and don't, and the rules.
 */
export function Topics({ entry, linkFor, example }: { entry: Entry; linkFor?: LinkFor; example?: (topic: string) => ReactNode }) {
  const topics = topicsOf(entry);
  return (
    <>
      {[...topics].map(([title, sections]) => (
        <Part key={title} id={slugOf(title)} title={title} description={(sections.find((s) => s.for !== "agent") ?? sections[0]).description}>
          {sections.map((s, i) => (
            <Freeforms key={i} section={s} />
          ))}
          {example?.(slugOf(title))}
          <RuleExamples sections={sections} />
          <GuidelinesTable label={title} sections={sections} linkFor={linkFor} />
        </Part>
      ))}
    </>
  );
}

/** A section's freeform blocks, each with its title on its first code block. */
function Freeforms({ section }: { section: Section }) {
  return (
    <>
      {(section.freeform ?? []).map((f) => (
        <Markdown key={f.title} text={f.body ?? ""} title={f.title} />
      ))}
    </>
  );
}

/**
 * The examples on a topic's rules, in the order they're written, so a do and the don't after it
 * sit side by side. A must-not or should-not rule's example is a don't.
 */
function RuleExamples({ sections }: { sections: Section[] }) {
  const items = sections.flatMap((s) => s.items ?? []).filter((item) => item.example);
  if (!items.length) return null;
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {items.map((item, i) => {
        const dont = item.level === "must-not" || item.level === "should-not";
        const title = (
          <span className="flex items-center gap-1.5">
            {dont ? <X aria-hidden className="size-icon-sm text-danger" /> : <Check aria-hidden className="size-icon-sm text-success" />}
            <span className="text-label-12-medium text-primary">{dont ? "Don't" : "Do"}</span>
            {item.example!.title}
          </span>
        );
        return <Markdown key={i} text={item.example!.description ?? ""} title={title} fill />;
      })}
    </div>
  );
}

const sectionFor = (entry: Entry, context: string) => (entry.sections ?? []).find((s) => s.kind === "definitions" && s.context === context && s.items?.length);

/**
 * A guide's principles, a `definitions` section with `context: slash.principles`: a numbered list,
 * one under another, straight on the page.
 */
export function Principles({ entry }: { entry: Entry }) {
  const section = sectionFor(entry, "slash.principles");
  if (!section) return null;
  return (
    <Part id="principles" title={section.title ?? "Principles"} description={section.description}>
      <ol className="flex max-w-170 flex-col gap-5 pt-1">
        {section.items!.map((item, i) => (
          <li key={item.term} className="flex items-baseline gap-3">
            <span className="text-mono-label-12 text-tertiary">{String(i + 1).padStart(2, "0")}</span>
            <div className="flex flex-col gap-1">
              <h3 className="text-label-14-medium">{item.term}</h3>
              <p className="text-body-14 text-secondary">
                <Text>{item.definition ?? ""}</Text>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Part>
  );
}

/**
 * A guide's glossary, a `definitions` section with `context: terms`: one term to a row, its line
 * beside it, or under it on a narrow page.
 */
export function Concepts({ entry }: { entry: Entry }) {
  const section = sectionFor(entry, "terms");
  if (!section) return null;
  return (
    <Part id="concepts" title={section.title ?? "Concepts"} description={section.description}>
      <dl className="flex flex-col border-b border-divider-primary">
        {section.items!.map((item) => (
          <div key={item.term} className="flex flex-col gap-0.5 border-t border-divider-primary py-2.5 sm:flex-row sm:items-baseline sm:gap-6">
            <dt className="text-label-14-medium sm:w-32 sm:shrink-0">{item.term}</dt>
            <dd className="max-w-170 text-body-14 text-secondary">
              <Text>{item.definition ?? ""}</Text>
            </dd>
          </div>
        ))}
      </dl>
    </Part>
  );
}

/** The anatomy part of a guide: its freeform blocks, like where the files live, over the table. */
export function AnatomyPart({ entry }: { entry: Entry }) {
  const section = sectionFor(entry, "anatomy");
  if (!section) return null;
  return (
    <Part id="anatomy" title={section.title ?? "Anatomy"} description={section.description}>
      <Freeforms section={section} />
      <Anatomy entry={entry} />
    </Part>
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
export function Steps({ entry, layout }: { entry: Entry; layout?: "column" | "wide" }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "steps" && s.items?.length);
  return (
    <>
      {sections.map((s, i) => (
        <Part key={i} id={`steps-${i}`} title={s.title ?? "Steps"} description={s.description} layout={layout}>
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
