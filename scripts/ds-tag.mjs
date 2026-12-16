// pnpm ds:tag
// Tags each system's and the prototype kit's released version as <name>@<version>, like
// internal-app@0.1.0 or prototype-kit@0.1.0, when the
// tag doesn't exist yet. (Changesets' own git-tag names tags after the package, as in
// @slash-universe/internal-app@0.1.0.) A version is released once its CHANGELOG.md heading has a
// date, which pnpm ds:version adds; an undated one is skipped. Run it on main after the release
// merges, then push the tags with git push --tags.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseChangelog, releasePackages } from "./lib/changelog.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
if (branch !== "main") {
  console.error(`Tags go on main, after the release merges. This is ${branch}.`);
  process.exit(1);
}

const created = [];
for (const { system, version, changelog } of releasePackages(root)) {
  const tag = `${system}@${version}`;
  if (git("tag", "--list", tag)) {
    console.log(`${tag}: already tagged`);
    continue;
  }
  const release = existsSync(changelog) ? parseChangelog(readFileSync(changelog, "utf8")).releases.find((r) => r.version === version) : null;
  if (!release?.date) {
    console.log(`${tag}: not released yet (no date in CHANGELOG.md; pnpm ds:version adds it)`);
    continue;
  }
  git("tag", tag);
  created.push(tag);
  console.log(`${tag}: tagged`);
}

if (created.length) console.log("Push them with: git push --tags");
