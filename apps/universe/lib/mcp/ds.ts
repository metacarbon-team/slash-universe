// The design system, for Claude: ds_search finds entries by what they're for, and ds_get_entry
// returns one entry's whole DSDS file, with its guidelines for agents, and a component's props. The
// system's own entry leads to its skill, the guide to building a prototype, and the names of its
// tokens and components, so Claude starts there. Nothing here is a list of its own: tokens come from
// the system's data, props and the kit's functions from the code, through pnpm ds:publish.

import "server-only";
import { manifest as slashApp, tokens as slashAppTokens } from "@slash-universe/slash-app/data";
import { KIT_PACKAGE, kitRuntime, systemPackage, systemRuntime, type ComponentApi, type FunctionApi } from "../prototypes/runtimes";

/** Systems prototypes are built on. The app's own system, Internal app, isn't one. */
export const PROTOTYPE_SYSTEMS = { "slash-app": { files: slashApp.files, tokens: slashAppTokens } } as const;
export type PrototypeSystem = keyof typeof PROTOTYPE_SYSTEMS;

type Entry = { id: string; kind: string; name: string; description: string; metadata?: { group?: string; tags?: string[]; status?: { status?: string } }; sourceFiles?: { file: string | { href: string } }[] };

/** A sourceFiles link, from the entry's own folder, as a path in the system's package: src/components/button.tsx. */
const sourcePath = (file: string | { href: string }) => (typeof file === "string" ? file : file.href).replace(/^(\.\.?\/)+/, "");

function entries(system: PrototypeSystem) {
  return PROTOTYPE_SYSTEMS[system].files.flatMap((file) => (file.doc.entries as Entry[]).map((entry) => ({ entry, file })));
}

/** Entries that match every word of the query, best first; tokens only when asked for. */
export function searchEntries(system: PrototypeSystem, query: string, kinds?: string[]) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const wanted = kinds?.length ? new Set(kinds) : null;
  const scored = entries(system)
    .filter(({ entry }) => (wanted ? wanted.has(entry.kind) : entry.kind !== "token"))
    .map(({ entry, file }) => {
      const name = entry.name.toLowerCase();
      const haystack = [entry.id, entry.name, entry.description, entry.metadata?.group, ...(entry.metadata?.tags ?? [])].join(" ").toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return null;
      const score = words.reduce((n, w) => n + (name === w ? 10 : name.includes(w) ? 4 : entry.id.includes(w) ? 2 : 1), 0);
      return { score, entry, file };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
  return scored.slice(0, 40).map(({ entry, file }) => ({
    id: entry.id,
    kind: entry.kind,
    name: entry.name,
    description: entry.description,
    group: entry.metadata?.group ?? null,
    status: entry.metadata?.status?.status ?? null,
    file: file.path,
  }));
}

/**
 * What the system's entry has besides its DSDS file, each read on its own: together they're more
 * than Claude Code keeps of one result, so it would see only the start.
 */
export const SYSTEM_PARTS = {
  skill: "How to build with the system: class names, components in short, and rules.",
  guide: "How a prototype's files are laid out, and every function the prototype kit exports.",
  tokens: "Every token's class name.",
  components: "Every component and part the runtime exports, with its props' names, and its hooks and helpers, like useToast.",
} as const;
export type SystemPart = keyof typeof SYSTEM_PARTS;

/** `name (required): type — what it's for`, a prop a line. */
const propLines = (component: ComponentApi) =>
  component.props.map((p) => `${p.name}${p.required ? " (required)" : ""}: ${p.type}${p.description ? ` — ${p.description}` : ""}`);

const functionLine = (f: FunctionApi) => `${f.name}${f.signature}${f.description ? ` — ${f.description}` : ""}`;

/** Class names with the same start on one line: bg-neutral-subtle-{default hover active disabled}. */
function tokenLines(system: PrototypeSystem) {
  const groups = new Map<string, string[]>();
  for (const { utility } of PROTOTYPE_SYSTEMS[system].tokens) {
    if (!utility) continue;
    const cut = /^[\w.-]+$/.test(utility) ? utility.lastIndexOf("-") + 1 : 0;
    const start = utility.slice(0, cut);
    const ends = groups.get(start) ?? [];
    if (!ends.includes(utility.slice(cut))) ends.push(utility.slice(cut));
    groups.set(start, ends);
  }
  return [...groups].flatMap(([start, ends]) => (!start ? ends : ends.length === 1 ? [start + ends[0]] : [`${start}{${ends.join(" ")}}`])).join("\n");
}

function systemPart(system: PrototypeSystem, part: SystemPart) {
  const runtime = systemRuntime(system);
  const kit = kitRuntime();
  switch (part) {
    case "skill":
      return { skill: runtime?.skill ?? null };
    case "guide":
      return {
        guide: kit?.guide ?? null,
        kit: kit && {
          package: KIT_PACKAGE,
          functions: kit.api.functions.map(functionLine),
          components: Object.fromEntries(kit.api.components.map((c) => [c.name, propLines(c)])),
        },
      };
    case "tokens":
      return { tokens: tokenLines(system) };
    case "components":
      return {
        package: systemPackage(system),
        components: runtime?.components.map((c) => `${c.name}: ${c.props.map((p) => p.name + (p.required ? "*" : "")).join(" ") || "no props of its own"}`).join("\n") ?? null,
        functions: runtime?.functions.map(functionLine) ?? null,
        note: "* is required. Each also takes what its element does, like className. ds_get_entry with a component's name gives its props' types and its rules.",
      };
  }
}

/**
 * One entry by id or name: its DSDS file as YAML, and for a component its props, from the code. The
 * system's entry lists its parts, and with `part` returns that one alone.
 */
export function getEntry(system: PrototypeSystem, idOrName: string, part?: SystemPart) {
  const needle = idOrName.trim().toLowerCase();
  // An export's name finds its entry too: IconButton is Icon button.
  const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const found =
    entries(system).find(({ entry }) => entry.id.toLowerCase() === needle || entry.name.toLowerCase() === needle) ??
    entries(system).find(({ entry }) => bare(entry.id) === bare(needle) || bare(entry.name) === bare(needle));
  if (!found) return null;
  const { entry, file } = found;
  // Only the system's entry comes in parts.
  if (part && entry.kind === "system") return { id: entry.id, part, ...systemPart(system, part) };
  const runtime = systemRuntime(system);
  const result: Record<string, unknown> = {
    id: entry.id,
    kind: entry.kind,
    name: entry.name,
    file: file.path,
    // The whole file: an entry's guidelines, examples and rules sit beside it.
    dsds: file.yaml,
  };
  if (entry.kind === "system") {
    result.runtime = runtime ? { package: systemPackage(system), version: runtime.version } : null;
    result.parts = { note: "Read each with ds_get_entry, this id and part. Before you build, read skill and guide.", ...SYSTEM_PARTS };
  }
  if (entry.kind === "component") {
    const sources = new Set((entry.sourceFiles ?? []).map((s) => sourcePath(s.file)));
    const parts = runtime?.components.filter((c) => c.file && sources.has(c.file)) ?? [];
    // From the code of the version prototypes load, so it's what exists; the DSDS file says how to use it.
    result.props = Object.fromEntries(parts.map((c) => [c.name, propLines(c)]));
  }
  return result;
}
