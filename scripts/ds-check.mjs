// pnpm ds:check
// Checks every design system in systems/ against DSDS 0.23.1 and its own tokens:
//   1. each *.dsds.yaml validates against schemas/dsds-0.23.1.bundled.yaml
//   2. the system file lists every DSDS file in manifest/ (rel: file)
//   3. every `to:` pointer lands on an entry, and every `#item` on an item
//   4. each token entry's `source` and `tokenType` match its DTCG token
//   5. each token entry's Tailwind utility matches what the theme generates
//   6. every token that becomes a utility has an entry
//   7. the generated files in src/ are up to date (run pnpm ds:build)
//   8. every OKLCH color fits in sRGB and its hex fallback matches it
//   9. each theme overrides every semantic color and material, and each theme entry's source exists

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import YAML from "yaml";
import { buildOutputs } from "./build-system.mjs";
import { listFiles } from "./lib/manifest.mjs";
import { loadTheme, loadTokens, oklchHex, tailwindFor, themeNames } from "./lib/tokens.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const schema = YAML.parse(readFileSync(join(root, "schemas", "dsds-0.23.1.bundled.yaml"), "utf8"));
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const problems = [];
const report = (file, msg) => problems.push(`${relative(root, file)}: ${msg}`);

// The id DSDS derives for an item without one (common/id.schema.yaml).
const deriveId = (text = "") => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const itemIds = (entry) => {
  const ids = new Set();
  for (const section of entry.sections ?? []) {
    for (const item of section.items ?? []) {
      ids.add(item.id ?? deriveId(item.term ?? item.statement ?? item.title));
    }
  }
  for (const trait of entry.traits ?? []) ids.add(trait.id);
  return ids;
};

// Collect every `to:` in an object, with where it was found.
function* pointers(node, path = []) {
  if (Array.isArray(node)) {
    for (const [i, v] of node.entries()) yield* pointers(v, [...path, i]);
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "to" && typeof v === "string") yield { to: v, path: path.join(".") };
      else yield* pointers(v, [...path, k]);
    }
  }
}

const systems = readdirSync(join(root, "systems")).filter((s) => existsSync(join(root, "systems", s, "manifest")));

for (const system of systems) {
  const dir = join(root, "systems", system);
  const manifest = join(dir, "manifest");
  const systemFile = join(manifest, `${system}.dsds.yaml`);
  const files = listFiles(manifest, ".dsds.yaml");
  const docs = new Map(files.map((f) => [f, YAML.parse(readFileSync(f, "utf8"))]));

  // 1. Schema
  for (const [file, doc] of docs) {
    if (!validate(doc)) {
      for (const e of validate.errors) report(file, `schema: ${e.instancePath || "/"} ${e.message}`);
    }
  }

  // 2. The system file lists every file
  if (!docs.has(systemFile)) {
    report(systemFile, "missing: every system needs manifest/<system>.dsds.yaml");
    continue;
  }
  const listed = new Set(
    (docs.get(systemFile).refs ?? [])
      .filter((r) => r.rel === "file" && r.href)
      .map((r) => resolvePath(dirname(systemFile), r.href)),
  );
  for (const file of files) {
    if (file !== systemFile && !listed.has(file)) report(systemFile, `doesn't list ${relative(manifest, file)} (add it under refs with rel: file)`);
  }
  for (const file of listed) if (!existsSync(file)) report(systemFile, `lists ${relative(manifest, file)}, which doesn't exist`);

  // Every entry in the system, by id
  const entries = new Map();
  for (const [file, doc] of docs) {
    for (const entry of doc.entries ?? []) {
      if (entries.has(entry.id)) report(file, `entry ${entry.id} is also defined in ${relative(root, entries.get(entry.id).file)}`);
      entries.set(entry.id, { entry, file });
    }
  }

  // 3. Pointers
  for (const { entry, file } of entries.values()) {
    for (const { to, path } of pointers(entry)) {
      const [id, item] = to.split("#");
      const target = entries.get(id);
      if (!target) report(file, `${entry.id} ${path}: points at ${id}, which isn't an entry`);
      else if (item && !itemIds(target.entry).has(item.split(".")[0])) report(file, `${entry.id} ${path}: ${id} has no item ${item}`);
    }
  }

  // 4–6. Tokens
  const hasTokens = existsSync(join(manifest, "tokens"));
  const tokens = hasTokens ? loadTokens(dir) : new Map();
  const documented = new Set();
  for (const { entry, file } of entries.values()) {
    if (entry.kind !== "token") continue;
    documented.add(entry.id);
    const token = tokens.get(entry.id);
    if (!token) {
      report(file, `${entry.id}: no DTCG token with this path`);
      continue;
    }
    const source = typeof entry.source === "string" ? entry.source : entry.source?.href;
    const expected = relative(dirname(file), join(dir, token.file)) + token.pointer;
    if (source !== expected) report(file, `${entry.id}: source is ${source}, expected ${expected}`);
    if (entry.tokenType && entry.tokenType !== token.type) report(file, `${entry.id}: tokenType ${entry.tokenType}, but DTCG says ${token.type}`);
    const utility = entry.$extensions?.["slash-universe.tailwind"]?.utility;
    const generated = tailwindFor(token).utility;
    if (generated && utility !== generated) report(file, `${entry.id}: utility is ${utility ?? "missing"}, the theme makes ${generated}`);
  }
  for (const token of tokens.values()) {
    const tw = tailwindFor(token);
    if (tw.vars.length && !documented.has(token.id)) report(join(dir, token.file), `${token.id} becomes ${tw.utility} but has no DSDS entry`);
  }

  // 7. Generated files are current
  for (const [file, expected] of Object.entries(buildOutputs(dir, system))) {
    const current = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (current !== expected) report(file, "out of date: run pnpm ds:build");
  }

  // 8. OKLCH colors: in sRGB, hex fallback matches
  const themes = hasTokens ? Object.fromEntries(themeNames(dir).map((n) => [n, loadTheme(dir, n, tokens)])) : {};
  const checkColor = (token, where) => {
    if (token.type !== "color" || token.aliasOf) return;
    const v = token.raw;
    if (v.colorSpace !== "oklch") return;
    const { hex, inGamut } = oklchHex(v.components);
    if (!inGamut) report(join(dir, where), `${token.id}: oklch(${v.components.join(" ")}) is outside sRGB; lower its chroma`);
    if (v.hex && v.hex.toLowerCase() !== hex) report(join(dir, where), `${token.id}: hex is ${v.hex}, oklch(${v.components.join(" ")}) is ${hex}`);
  };
  for (const token of tokens.values()) checkColor(token, token.file);
  for (const theme of Object.values(themes)) for (const token of theme.values()) checkColor(token, token.file);

  // 9. Themes cover every semantic color; theme entries point at real files
  for (const [name, theme] of Object.entries(themes)) {
    for (const token of tokens.values()) {
      const themed = (token.type === "color" && !token.palette) || token.path[0] === "material";
      if (themed && !theme.has(token.id)) {
        report(join(manifest, "tokens", "themes", `${name}.tokens.json`), `doesn't override ${token.id}`);
      }
    }
  }
  for (const { entry, file } of entries.values()) {
    if (entry.kind !== "theme") continue;
    const source = typeof entry.source === "string" ? entry.source : entry.source?.href;
    if (!source || !existsSync(resolvePath(dirname(file), source))) report(file, `theme ${entry.id}: source ${source} doesn't exist`);
  }

  console.log(`${system}: ${files.length} files, ${entries.size} entries, ${tokens.size} tokens`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("ds:check passed");
