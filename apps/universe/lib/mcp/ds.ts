// The design system, for Claude: ds_search finds entries by what they're for, and ds_get_entry
// returns one entry's whole DSDS file, with its guidelines for agents. The system's own entry also
// carries its skill and the guide to building a prototype, so Claude starts there.

import "server-only";
import { manifest as slashApp, tokens as slashAppTokens } from "@slash-universe/slash-app/data";
import { kitRuntime, systemRuntime } from "../prototypes/runtimes";

/** Systems prototypes are built on. The app's own system, Internal app, isn't one. */
export const PROTOTYPE_SYSTEMS = { "slash-app": { files: slashApp.files, tokens: slashAppTokens } } as const;
export type PrototypeSystem = keyof typeof PROTOTYPE_SYSTEMS;

type Entry = { id: string; kind: string; name: string; description: string; metadata?: { group?: string; tags?: string[]; status?: { status?: string } } };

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

/** One entry by id or name: its DSDS file as YAML. The system's entry adds its skill and the prototype guide. */
export function getEntry(system: PrototypeSystem, idOrName: string) {
  const needle = idOrName.trim().toLowerCase();
  // An export's name finds its entry too: IconButton is Icon button.
  const bare = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const found =
    entries(system).find(({ entry }) => entry.id.toLowerCase() === needle || entry.name.toLowerCase() === needle) ??
    entries(system).find(({ entry }) => bare(entry.id) === bare(needle) || bare(entry.name) === bare(needle));
  if (!found) return null;
  const { entry, file } = found;
  const tokenCount = PROTOTYPE_SYSTEMS[system].tokens.length;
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
    result.runtime = runtime ? { package: `@slash-universe/${system}`, version: runtime.version, exports: runtime.exports } : null;
    result.tokens = `${tokenCount} tokens; find one with ds_search and kinds ["token"].`;
    result.skill = runtime?.skill ?? null;
    result.prototype_guide = kitRuntime()?.guide ?? null;
  }
  return result;
}
