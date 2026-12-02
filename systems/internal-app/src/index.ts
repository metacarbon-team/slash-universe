// Internal app design system, as the app imports it: the runtime (every component, pattern and
// helper, in runtime.ts) plus the tokens, entries and changelog the design system space shows.
// A published version keeps these apart: runtime.js is the runtime only, and manifest.json holds
// the entries and tokens.

import changelogJson from "./changelog.generated.json";
import manifestJson from "./manifest.generated.json";
import tokensJson from "./tokens.generated.json";

export * from "./runtime";

// ---- Tokens and entries, for the review pages ---------------------------------------

export type Token = {
  id: string;
  type: string;
  description: string | null;
  aliasOf: string | null;
  /** Plain CSS value; colors as hex. */
  css: string;
  /** oklch() form, for OKLCH colors. */
  oklch: string | null;
  value: unknown;
  cssVar: string | null;
  utility: string | null;
  /** True for base palette steps, which never become utilities. */
  palette: boolean;
  source: string;
  /** Overrides per theme, like dark. */
  themes: Record<string, { aliasOf: string | null; css: string; oklch: string | null }>;
  /** For text styles: every class it composes into, like text-label-14-medium. */
  variants?: string[];
};

export type ManifestFile = {
  path: string;
  yaml: string;
  // DSDS 0.23.1 base document, parsed.
  doc: {
    schemaVersion: string;
    name: string;
    entries: Array<Record<string, unknown> & { id: string; kind: string; name: string; description: string }>;
    refs?: Array<Record<string, unknown>>;
  };
};

export type Bump = "major" | "minor" | "patch";

/** One changelog line: the entries it names, by name, and what changed. */
export type Change = { bump: Bump; names: string[]; text: string; commit?: string };

/** A release from CHANGELOG.md. `date` is null until pnpm ds:version releases it. */
export type Release = { version: string; date: string | null; bump: Bump | null; changes: Change[] };

export type Changelog = {
  system: string;
  version: string;
  /** Pending changesets, and the version they'd make. */
  unreleased: { next: string; bump: Bump; changes: Change[] } | null;
  /** Newest first. */
  releases: Release[];
};

export const tokens = tokensJson as Token[];
export const manifest = manifestJson as { files: ManifestFile[] };
export const changelog = changelogJson as Changelog;
