// pnpm ds:build [system]
// For each design system in systems/, writes five generated files into src/:
//   theme.css                palette variables, the Tailwind theme, OKLCH upgrades, themes
//   tokens.generated.json    every token, resolved, with its utility and theme values
//   manifest.generated.json  every DSDS file, parsed and as raw YAML, for the app to show
//   merge.generated.json     the system's own classes, for tailwind-variants to merge right
//   changelog.generated.json CHANGELOG.md and the pending changesets, for the changelog page
// and, for a system with an icons/ folder, its own icons (scripts/lib/icons.mjs):
//   icons.generated.json     every icon's viewBox and markup, for the app to show
//   icons.generated.ts       a component per icon, for the runtime

import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { changelogJson } from "./lib/changelog.mjs";
import { iconOutputs, loadIcons } from "./lib/icons.mjs";
import { manifestJson } from "./lib/manifest.mjs";
import { flatten, loadTheme, loadTokens, mergeConfig, themeCss, themeNames } from "./lib/tokens.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const only = process.argv[2];
const systems = readdirSync(join(root, "systems")).filter(
  (s) => (!only || s === only) && existsSync(join(root, "systems", s, "manifest")),
);

export function buildOutputs(dir, system) {
  const out = { [join(dir, "src", "manifest.generated.json")]: manifestJson(dir) };
  if (existsSync(join(dir, "CHANGELOG.md"))) out[join(dir, "src", "changelog.generated.json")] = changelogJson(dir, root);
  if (existsSync(join(dir, "manifest", "tokens"))) {
    const tokens = loadTokens(dir);
    const themes = Object.fromEntries(themeNames(dir).map((n) => [n, loadTheme(dir, n, tokens)]));
    out[join(dir, "src", "theme.css")] = themeCss(tokens, system, themes);
    out[join(dir, "src", "tokens.generated.json")] = JSON.stringify(flatten(tokens, themes), null, 2) + "\n";
    out[join(dir, "src", "merge.generated.json")] = JSON.stringify(mergeConfig(tokens), null, 2) + "\n";
  }
  const icons = loadIcons(dir);
  if (icons) {
    const { json, ts } = iconOutputs(icons);
    out[join(dir, "src", "icons.generated.json")] = json;
    out[join(dir, "src", "icons.generated.ts")] = ts;
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const system of systems) {
    const outputs = buildOutputs(join(root, "systems", system), system);
    for (const [file, content] of Object.entries(outputs)) writeFileSync(file, content);
    console.log(`${system}: ${Object.keys(outputs).length} files -> src/`);
  }
}
