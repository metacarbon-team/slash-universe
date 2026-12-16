// pnpm ds:version
// Versions the design systems and the prototype kit from their pending changesets and gets them ready to release:
//   1. changeset version bumps each changed system's package.json and writes its CHANGELOG.md
//   2. every release in a CHANGELOG.md without a date gets today's, as ## 0.2.0 (2026-11-24)
//   3. the system entry's metadata.version follows the package's version
//   4. ds:build, so the generated manifest carries the new version
// Run it in the pull request that releases. With no changesets it skips step 1, which is how a
// version written by hand, like 0.1.0, gets its date.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { parseChangelog, pendingChangesets, releasePackages, today } from "./lib/changelog.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// 1. Changesets
const pending = pendingChangesets(root);
if (pending.length) {
  execFileSync(join(root, "node_modules", ".bin", "changeset"), ["version"], { cwd: root, stdio: "inherit" });
} else {
  console.log("No changesets: dating releases and syncing versions only.");
}

const date = today();
for (const { system, dir, version, changelog } of releasePackages(root)) {
  // Read again: changeset version may have just changed them.
  const pkgVersion = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version ?? version;

  // 2. Dates
  if (existsSync(changelog)) {
    const md = readFileSync(changelog, "utf8");
    const { releases } = parseChangelog(md);
    const lines = md.split("\n");
    const dated = [];
    for (const r of releases.filter((r) => !r.date)) {
      lines[r.line - 1] = `## ${r.version} (${date})`;
      dated.push(r.version);
    }
    if (dated.length) {
      writeFileSync(changelog, lines.join("\n"));
      console.log(`${system}: dated ${dated.join(", ")} as ${date}`);
    }
  }

  // 3. The system entry's version, edited in place so the file keeps its comments and layout.
  const systemFile = join(dir, "manifest", `${system}.dsds.yaml`);
  if (!existsSync(systemFile)) continue;
  const yaml = readFileSync(systemFile, "utf8");
  const entry = (YAML.parse(yaml).entries ?? []).find((e) => e.kind === "system");
  const current = entry?.metadata?.version;
  if (current === pkgVersion) continue;
  const next = yaml.replace(/^([ \t]+version:[ \t]*)(\S+)[ \t]*$/m, (_, key) => `${key}${pkgVersion}`);
  const check = (YAML.parse(next).entries ?? []).find((e) => e.kind === "system");
  if (check?.metadata?.version !== pkgVersion) {
    console.error(`${relative(root, systemFile)}: couldn't set metadata.version to ${pkgVersion}; set it by hand`);
    process.exitCode = 1;
    continue;
  }
  writeFileSync(systemFile, next);
  console.log(`${system}: metadata.version ${current ?? "(none)"} -> ${pkgVersion}`);
}

// 4. Generated files
execFileSync(process.execPath, [join(root, "scripts", "build-system.mjs")], { cwd: root, stdio: "inherit" });
console.log("Next: pnpm ds:check, then commit the release.");
