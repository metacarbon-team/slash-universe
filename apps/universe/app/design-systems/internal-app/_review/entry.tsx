// Shared by the Internal app review pages: the page frame and header, and the
// parts of a DSDS entry they show (guidelines, traits, anatomy). Everything is
// read from the entries; nothing is hand-copied.

import Link from "next/link";
import { ArrowRight, Sparkle } from "@phosphor-icons/react/dist/ssr";
import { Badge, manifest, TooltipProvider } from "@slash-universe/internal-app";
import { InlineScript } from "@/components/inline-script";
import { applySavedTheme } from "./theme";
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
  refs?: Array<{ href?: string; rel?: string }>;
};

export const entries: Entry[] = manifest.files.flatMap((f) => (f.doc.entries as unknown as Entry[]).map((e) => ({ ...e, file: f.path })));
export const byId = new Map(entries.map((e) => [e.id, e]));
export const system = entries.find((e) => e.kind === "system")!;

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

/** The kind and id above an entry's name. */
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
 *   ├─ variant      secondary · primary · ghost · destructive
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

const PAGES = [
  { id: "foundations", name: "Foundations", href: "/design-systems/internal-app/foundations" },
  { id: "components", name: "Components", href: "/design-systems/internal-app/components" },
] as const;

/** The review page frame: the main panel, its top bar, and the saved theme. */
export function ReviewFrame({
  page,
  nav,
  children,
}: {
  page: (typeof PAGES)[number]["id"];
  nav?: React.ReactNode;
  children: React.ReactNode;
}) {
  const current = PAGES.find((p) => p.id === page)!;
  const other = PAGES.find((p) => p.id !== page)!;
  return (
    <div className="flex min-h-screen bg-secondary p-1.5 text-primary">
      <InlineScript html={applySavedTheme} />
      <main className="flex min-w-0 flex-1 flex-col rounded-sm bg-primary material-small">
        <header className="sticky top-0 z-20 flex shrink-0 items-center gap-2 rounded-t-sm border-b border-divider-primary bg-primary px-4 py-2.5">
          <span className="whitespace-nowrap text-secondary">{system.name}</span>
          <span className="text-tertiary">/</span>
          <span className="whitespace-nowrap text-label-14-medium">{current.name}</span>
          <Badge dot="warning">{system.metadata?.status?.status}</Badge>
          <Meta>v{system.metadata?.version}</Meta>
          <div className="ml-auto flex items-center gap-4">
            {nav}
            <Link href={other.href} className="flex items-center gap-1 text-label-13-medium text-secondary transition hover:text-primary">
              {other.name}
              <ArrowRight className="size-icon-sm" />
            </Link>
            <ThemeSwitcher />
          </div>
        </header>
        <TooltipProvider>{children}</TooltipProvider>
      </main>
    </div>
  );
}
