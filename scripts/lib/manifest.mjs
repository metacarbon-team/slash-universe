// Collects a system's DSDS files into one JSON document the app can import,
// so pages never read YAML from disk at runtime.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import YAML from "yaml";

export const listFiles = (dir, suffix) =>
  readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const p = join(dir, name);
      return statSync(p).isDirectory() ? listFiles(p, suffix) : name.endsWith(suffix) ? [p] : [];
    });

export function manifestJson(systemDir) {
  const manifest = join(systemDir, "manifest");
  const files = listFiles(manifest, ".dsds.yaml").map((file) => {
    const yaml = readFileSync(file, "utf8");
    return { path: relative(systemDir, file), yaml, doc: YAML.parse(yaml) };
  });
  return JSON.stringify({ files }, null, 2) + "\n";
}
