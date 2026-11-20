// pnpm ds:build [system]
// For each design system in systems/, writes three generated files into src/:
//   theme.css               the Tailwind theme, from the DTCG tokens
//   tokens.generated.json   every token, resolved, with its utility
//   manifest.generated.json every DSDS file, parsed and as raw YAML, for the app to show

import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { manifestJson } from "./lib/manifest.mjs";
import { flatten, loadTokens, themeCss } from "./lib/tokens.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const only = process.argv[2];
const systems = readdirSync(join(root, "systems")).filter(
  (s) => (!only || s === only) && existsSync(join(root, "systems", s, "manifest")),
);

for (const system of systems) {
  const dir = join(root, "systems", system);
  const out = [];
  if (existsSync(join(dir, "manifest", "tokens"))) {
    const tokens = loadTokens(dir);
    writeFileSync(join(dir, "src", "theme.css"), themeCss(tokens, system));
    writeFileSync(join(dir, "src", "tokens.generated.json"), JSON.stringify(flatten(tokens), null, 2) + "\n");
    out.push(`${tokens.size} tokens`);
  }
  writeFileSync(join(dir, "src", "manifest.generated.json"), manifestJson(dir));
  out.push("manifest");
  console.log(`${system}: ${out.join(", ")} -> src/`);
}
