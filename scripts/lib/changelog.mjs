// The changelog form every system shares, read by ds:check, ds:version and ds:tag.
//
// A system's CHANGELOG.md is what `changeset version` writes, plus a date on each release:
//
//   ## 0.2.0 (2026-11-24)              a release; (unreleased) or no date until ds:version dates it
//
//   ### Minor Changes                  Major, Minor or Patch Changes; the highest is the release's bump
//
//   - 4b5512b: Table: Rows take…       the commit Changesets adds, then the line
//
// Every line, in a changeset or in the changelog, starts with the entries it changes, by name:
//
//   Table: Rows take a fill on hover.
//   Spacing, Sizes: Token tables show a sample of each.
//   Internal app: tv() knows the system's text styles.     the system's own name, for no single entry

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";

export const BUMPS = ["major", "minor", "patch"];
const SECTION = { "Major Changes": "major", "Minor Changes": "minor", "Patch Changes": "patch" };

const VERSION_HEADING = /^#{1,6}\s+\d+\.\d+/; // what Changesets looks for to insert above
const HEADING = /^## (\d+\.\d+\.\d+(?:-[\w.]+)?)(?: \((\d{4}-\d{2}-\d{2}|unreleased)\))?\s*$/;
const LINE = /^(?:([0-9a-f]{7,40}): )?(.+?): (.+)$/s;

/** Today in the local time zone, as 2026-11-24. */
export const today = () => new Date().toLocaleDateString("en-CA");

/** Splits `Table, Badge: Rows take…` (after any commit) into the names and the text. */
export function parseLine(line) {
  const m = LINE.exec(line.trim());
  if (!m) return null;
  return { commit: m[1] ?? null, names: m[2].split(",").map((n) => n.trim()), text: m[3].trim() };
}

/**
 * Reads a CHANGELOG.md into its intro and releases, newest first. A release is
 * { version, date, heading, line, bump, changes }, where date is null until it's
 * released, and each change is { bump, line, commit, names, text, raw }.
 */
export function parseChangelog(md) {
  const lines = md.split("\n");
  const releases = [];
  const problems = [];
  let release = null;
  let bump = null;
  let change = null;
  const intro = [];
  for (const [i, raw] of lines.entries()) {
    const n = i + 1;
    if (VERSION_HEADING.test(raw)) {
      const m = HEADING.exec(raw);
      if (!m) {
        problems.push({ line: n, msg: `"${raw}" isn't a release heading like ## 0.2.0 (2026-11-24)` });
        release = null;
        continue;
      }
      const date = m[2] && m[2] !== "unreleased" ? m[2] : null;
      release = { version: m[1], date, heading: raw, line: n, bump: null, changes: [] };
      releases.push(release);
      bump = null;
      change = null;
      continue;
    }
    if (!release) {
      intro.push(raw);
      continue;
    }
    if (raw.startsWith("### ")) {
      bump = SECTION[raw.slice(4).trim()] ?? null;
      if (!bump) problems.push({ line: n, msg: `"${raw}" isn't Major Changes, Minor Changes or Patch Changes` });
      change = null;
      continue;
    }
    if (raw.startsWith("- ")) {
      if (!bump) problems.push({ line: n, msg: "a line sits outside a Major, Minor or Patch Changes section" });
      const parsed = parseLine(raw.slice(2));
      change = { bump, line: n, raw: raw.slice(2), commit: parsed?.commit ?? null, names: parsed?.names ?? [], text: parsed?.text ?? raw.slice(2) };
      release.changes.push(change);
      continue;
    }
    if (change && /^\s{2,}\S/.test(raw)) {
      change.text += `\n${raw.trim()}`;
      continue;
    }
    if (raw.trim()) {
      problems.push({ line: n, msg: "only headings and lines starting with - go under a release" });
      change = null;
    }
  }
  for (const r of releases) r.bump = BUMPS.find((b) => r.changes.some((c) => c.bump === b)) ?? null;
  return { intro: intro.join("\n").trim(), releases, problems };
}

/** A pending changeset: { file, releases: { "<package>": "minor" }, summary }. */
export function parseChangeset(file) {
  const md = readFileSync(file, "utf8");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(md);
  if (!m) return { file, releases: {}, summary: md.trim(), problem: "has no front matter" };
  return { file, releases: YAML.parse(m[1]) ?? {}, summary: m[2].trim() };
}

/** Every pending changeset in .changeset/, oldest file name first. */
export function pendingChangesets(root) {
  const dir = join(root, ".changeset");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .sort()
    .map((f) => parseChangeset(join(dir, f)));
}

/** Systems in systems/ with their package name, version and changelog path. */
export function systemPackages(root) {
  const base = join(root, "systems");
  return readdirSync(base)
    .filter((s) => existsSync(join(base, s, "package.json")))
    .map((s) => {
      const dir = join(base, s);
      const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      return { system: s, dir, name: pkg.name, version: pkg.version, changelog: join(dir, "CHANGELOG.md") };
    });
}

/**
 * Everything that's released and tagged on its own version line: the design systems, then the
 * prototype kit (packages/prototype-kit), tagged as prototype-kit@<version>.
 */
export function releasePackages(root) {
  const dir = join(root, "packages", "prototype-kit");
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const kit = { system: "prototype-kit", dir, name: pkg.name, version: pkg.version, changelog: join(dir, "CHANGELOG.md") };
  return [...systemPackages(root), kit];
}

/** The version a bump makes, as Changesets counts it (a major on 0.x still goes to 1.0.0). */
export function bumpVersion(version, bump) {
  const [major, minor, patch] = version.split("-")[0].split(".").map(Number);
  if (bump === "major") return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/**
 * A system's changelog for the design system space, newest first: its pending changesets as
 * `unreleased` (with the version they'd make), then its releases from CHANGELOG.md. Each change is
 * { bump, names, text }, with the commit Changesets added when there is one.
 */
export function changelogJson(dir, root) {
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const md = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  const change = (bump, line, commit = null) => {
    const parsed = parseLine(line);
    return { bump, names: parsed?.names ?? [], text: parsed?.text ?? line.trim(), ...(commit ? { commit } : {}) };
  };
  const pending = pendingChangesets(root)
    .filter((cs) => BUMPS.includes(cs.releases?.[pkg.name]))
    .map((cs) => change(cs.releases[pkg.name], cs.summary));
  const bump = BUMPS.find((b) => pending.some((c) => c.bump === b));
  const releases = parseChangelog(md).releases.map((r) => ({
    version: r.version,
    date: r.date,
    bump: r.bump,
    changes: r.changes.map((c) => ({ bump: c.bump, names: c.names, text: c.text, ...(c.commit ? { commit: c.commit } : {}) })),
  }));
  const out = {
    system: pkg.name,
    version: pkg.version,
    unreleased: pending.length ? { next: bumpVersion(pkg.version, bump), bump, changes: pending } : null,
    releases,
  };
  return JSON.stringify(out, null, 2) + "\n";
}

/** Compares two x.y.z versions; prerelease suffixes sort before their release. */
export function compareVersions(a, b) {
  const [pa, sa = ""] = a.split("-");
  const [pb, sb = ""] = b.split("-");
  const x = pa.split(".").map(Number);
  const y = pb.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  if (sa === sb) return 0;
  if (!sa) return 1;
  if (!sb) return -1;
  return sa < sb ? -1 : 1;
}
