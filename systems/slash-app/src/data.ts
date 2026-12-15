// Slash app's data, without its runtime or styles: the tokens, entries and changelog, for the
// design system space. The app's own screens are Internal app, so they read Slash app as data and
// never load its components or stylesheet; live examples render in a frame.

import changelogJson from "./changelog.generated.json";
import iconsJson from "./icons.generated.json";
import manifestJson from "./manifest.generated.json";
import tokensJson from "./tokens.generated.json";

/** The crypto marks Crypto icon draws, as SVG strings, for the Icons page. */
export { CRYPTO_MARKS as cryptoMarks, markParts } from "./components/crypto-marks";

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

/** One of the system's own icons, from icons/: its markup per weight, in currentColor. */
export type SystemIcon = { viewBox: string; weights: { regular: string; fill?: string }; files: string[] };

/** The system's own icons, by component name. */
export const icons = iconsJson as Record<string, SystemIcon>;
