// Internal app foundations, for design review. Reads the DSDS entries and the
// resolved DTCG tokens from the system package; nothing here is hand-copied.
// This becomes the human view of foundation entries once the shell lands.

import type { Metadata } from "next";
import { Sparkle } from "@phosphor-icons/react/dist/ssr";
import { manifest, tokens, type Token } from "@slash-universe/internal-app";
import { ColorSpecimen } from "./color-specimen";
import { InlineScript } from "@/components/inline-script";
import { ROOT_ID, applySavedTheme } from "./theme";
import { ThemeSwitcher } from "./theme-switcher";
import {
  IconSpecimen,
  MotionSpecimen,
  RadiusSpecimen,
  ShadowSpecimen,
  SizeSpecimen,
  SpaceSpecimen,
  TypeSpecimen,
} from "./specimens";

export const metadata: Metadata = { title: "Foundations · Internal app" };

type Entry = {
  id: string;
  kind: string;
  name: string;
  description: string;
  metadata?: { version?: string; status?: { status: string } };
  sections?: Array<{
    kind: string;
    for: "all" | "human" | "agent";
    title?: string;
    items?: Array<{ level?: string; statement?: string; term?: string; definition?: string }>;
  }>;
};

const ORDER = ["color", "typography", "space", "size", "radius", "shadow", "motion", "icons"] as const;

const files = manifest.files;
const entries = files.flatMap((f) => (f.doc.entries as unknown as Entry[]).map((e) => ({ ...e, file: f.path })));
const byId = new Map(entries.map((e) => [e.id, e]));
const system = entries.find((e) => e.kind === "system")!;

// Tokens, named from their DSDS entry where they have one.
const named = tokens.map((t) => ({ ...t, name: byId.get(t.id)?.name ?? t.id }));
const tokensFor = (prefixes: string[]) => named.filter((t: Token) => prefixes.some((p) => t.id === p || t.id.startsWith(p + ".")));

const SPECIMEN: Record<(typeof ORDER)[number], React.ReactNode> = {
  color: <ColorSpecimen tokens={named.filter((t) => t.palette || t.id.startsWith("color."))} />,
  typography: <TypeSpecimen tokens={tokensFor(["font", "type"])} />,
  space: <SpaceSpecimen tokens={tokensFor(["space"])} />,
  size: <SizeSpecimen tokens={tokensFor(["size"])} />,
  radius: <RadiusSpecimen tokens={tokensFor(["radius"])} />,
  shadow: <ShadowSpecimen tokens={tokensFor(["shadow"])} />,
  motion: <MotionSpecimen tokens={tokensFor(["motion"])} />,
  icons: <IconSpecimen />,
};

/** Inline `code` in DSDS markdown. */
function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded-xs bg-selected px-4 text-mono-label-12">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

const LEVEL: Record<string, string> = {
  must: "bg-inverse-primary text-inverse-primary",
  should: "bg-muted text-primary",
  may: "border border-tertiary text-secondary",
  "should-not": "bg-muted text-danger",
  "must-not": "border border-tertiary text-danger",
};

function Guidelines({ entry }: { entry: Entry }) {
  const sections = (entry.sections ?? []).filter((s) => s.kind === "guidelines");
  if (!sections.length) return null;
  return (
    <div className="flex flex-col rounded-sm border border-tertiary">
      {sections.flatMap((section, si) =>
        (section.items ?? []).map((item, ii) => (
          <div
            key={`${si}-${ii}`}
            className={`grid grid-cols-[88px_1fr] items-baseline gap-12 border-b border-divider-secondary px-12 py-10 last:border-b-0 ${
              section.for === "agent" ? "bg-secondary" : ""
            }`}
          >
            <span className="flex">
              {section.for === "agent" ? (
                <span className="flex items-center gap-4 text-label-12 text-secondary">
                  <Sparkle className="size-icon-sm" />
                  Agent
                </span>
              ) : (
                <span className={`rounded-xs px-6 text-mono-label-12 ${LEVEL[item.level ?? "may"]}`}>{item.level}</span>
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

export default function FoundationsPage() {
  const foundations = ORDER.map((id) => byId.get(id)!).filter(Boolean);
  return (
    // The theme switcher sets data-theme on this root; everything inside flips.
    <div id={ROOT_ID} suppressHydrationWarning className="flex min-h-screen bg-secondary p-6 text-primary">
      <InlineScript html={applySavedTheme} />
      <main className="flex min-w-0 flex-1 flex-col rounded-sm border border-tertiary bg-primary">
        <header className="flex h-header shrink-0 items-center gap-8 border-b border-divider-primary px-16">
          <span className="text-secondary">{system.name}</span>
          <span className="text-tertiary">/</span>
          <span className="text-label-14-medium">Foundations</span>
          <span className="flex h-20 items-center gap-6 rounded-sm border border-tertiary px-6 text-label-12 text-secondary">
            <span className="size-6 rounded-full bg-warning-solid" />
            {system.metadata?.status?.status}
          </span>
          <Meta>v{system.metadata?.version}</Meta>
          <nav className="ml-auto flex items-center gap-12 text-label-12 text-secondary">
            {foundations.map((f) => (
              <a key={f.id} href={`#${f.id}`} className="hover:text-primary">
                {f.name}
              </a>
            ))}
          </nav>
          <ThemeSwitcher />
        </header>

        <div className="mx-auto flex w-full max-w-1040 flex-col gap-64 px-32 pt-48 pb-96">
          <section className="flex flex-col gap-12">
            <div className="flex items-center gap-8">
              <span className="rounded-xs bg-selected px-6 text-mono-label-12 text-secondary">system</span>
              <Meta>id: {system.id}</Meta>
            </div>
            <h1 className="text-heading-28-semibold">Foundations</h1>
            <p className="max-w-680 text-body-16 text-secondary">{system.description}</p>
            <Guidelines entry={system} />
          </section>

          {foundations.map((f) => (
            <section key={f.id} id={f.id} className="flex scroll-mt-24 flex-col gap-16">
              <div className="flex items-center gap-8">
                <span className="rounded-xs bg-selected px-6 text-mono-label-12 text-secondary">{f.kind}</span>
                <Meta>id: {f.id}</Meta>
              </div>
              <h2 className="text-heading-20-semibold">{f.name}</h2>
              <p className="max-w-680 text-secondary">
                <Text>{f.description}</Text>
              </p>
              <Guidelines entry={f} />
              <div className="pt-8">{SPECIMEN[f.id as (typeof ORDER)[number]]}</div>
              <Meta>{f.file}</Meta>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-mono-label-12 text-tertiary">{children}</span>;
}
