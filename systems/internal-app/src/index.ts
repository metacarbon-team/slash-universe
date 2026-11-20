// Internal app design system. Components are added here as they get their
// DSDS entries in manifest/components.

import manifestJson from "./manifest.generated.json";
import tokensJson from "./tokens.generated.json";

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

export const tokens = tokensJson as Token[];
export const manifest = manifestJson as { files: ManifestFile[] };
