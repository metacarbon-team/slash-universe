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
//  10. every component in src/components/ is exported from src/runtime.ts and has an entry whose
//      sourceFiles point at it, every such file exists, and each component entry has traits; a
//      pattern has no code (no src/patterns/, and its entry has no sourceFiles, traits, imports or
//      rel: source ref); each component or pattern entry has guidelines for all and for agent, and
//      an anatomy
//  11. a slash.spec-tree section is a tree of labelled branches and cases; a case links to an
//      example on its page and a test file that exists, or is marked none; the tree has Keyboard
//      and Errors branches, and every trait shows up in it as cases
//  12. the system entry's metadata.version is the package's version, and CHANGELOG.md is what
//      changeset version writes: a release for that version, newest first, each one dated or marked
//      (unreleased), its lines under Major, Minor or Patch Changes
//  13. every line, in CHANGELOG.md or a pending changeset, starts with the entries it changes by
//      name, like "Table: …" or "Spacing, Sizes: …", or the system's own name for no single entry. A
//      pending changeset names entries that exist; CHANGELOG.md is history, so it may name one
//      removed since (its lines were checked as changesets before ds:version wrote them)
//  14. a system's own icons (icons/*.svg) build cleanly, the runtime exports them, and none takes a
//      Phosphor icon's name
//  15. a component entry's enum traits have the values the code takes, for a trait named like a prop
//      (label-position is labelPosition): none the code doesn't have, and none missing. An entry
//      that differs on purpose says so in $extensions, under slash.props: partial for a trait that
//      leaves some values out, unset for a value that means leaving the prop out

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import YAML from "yaml";
import { buildOutputs } from "./build-system.mjs";
import { BUMPS, compareVersions, parseChangelog, parseLine, pendingChangesets } from "./lib/changelog.mjs";
import { listFiles } from "./lib/manifest.mjs";
import { readApi } from "./lib/props.mjs";
import { loadTheme, loadTokens, oklchHex, tailwindFor, themeNames } from "./lib/tokens.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const schema = YAML.parse(readFileSync(join(root, "schemas", "dsds-0.23.1.bundled.yaml"), "utf8"));
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const problems = [];
const report = (file, msg) => problems.push(`${relative(root, file)}: ${msg}`);

// Phosphor's icon names, from the package the systems depend on: one module each in dist/csr.
let phosphorCache;
const phosphorNames = () => {
  if (phosphorCache) return phosphorCache;
  const csr = join(root, "systems", "slash-app", "node_modules", "@phosphor-icons", "react", "dist", "csr");
  phosphorCache = new Set(existsSync(csr) ? readdirSync(csr).filter((f) => f.endsWith(".es.js")).map((f) => f.slice(0, -".es.js".length)) : []);
  return phosphorCache;
};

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

// 13. A line names entries that have a page (not tokens or themes), or the system itself.
const namesByPackage = new Map();
const checkNames = (file, where, line, names, systemName, { history = false } = {}) => {
  const parsed = parseLine(line);
  if (!parsed) {
    report(file, `${where}: start with the entries it changes, like "Table: …", or "${systemName}: …" for the whole system`);
    return;
  }
  // History can name an entry that's gone since; what's pending names what's there.
  if (history) return;
  for (const name of parsed.names) {
    if (!names.has(name)) report(file, `${where}: "${name}" isn't an entry; use an entry's name, like Table or Canvas side panel, or "${systemName}"`);
  }
};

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

  // 7. Generated files are current (building them also checks each icon's SVG)
  let outputs = {};
  try {
    outputs = buildOutputs(dir, system);
  } catch (error) {
    report(dir, error.message);
  }
  for (const [file, expected] of Object.entries(outputs)) {
    const current = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (current !== expected) report(file, "out of date: run pnpm ds:build");
  }

  // 14. The system's own icons: the runtime exports them, and none takes a Phosphor icon's name
  const iconsJson = outputs[join(dir, "src", "icons.generated.json")];
  if (iconsJson) {
    const runtimeFile = join(dir, "src", "runtime.ts");
    if (!readFileSync(runtimeFile, "utf8").includes('export * from "./icons.generated"')) report(runtimeFile, 'export the system\'s icons: export * from "./icons.generated"');
    for (const [name, icon] of Object.entries(JSON.parse(iconsJson))) {
      if (phosphorNames().has(name)) report(join(dir, icon.files[0]), `${name} is a Phosphor icon's name; use Phosphor's, or name this one for what's different`);
    }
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

  // 10. Components: code and entries match. Patterns: no code (DSDS: a pattern is a generic entry
  // on how existing components answer a recurring situation; anything with code is a component).
  const src = join(dir, "src");
  // The runtime entry, what a published version's runtime.js bundles; index.ts re-exports it.
  const index = existsSync(join(src, "runtime.ts")) ? join(src, "runtime.ts") : join(src, "index.ts");
  if (existsSync(join(src, "patterns"))) report(join(src, "patterns"), "a pattern has no code; anything with code is a component, in src/components/");
  const codeFiles = existsSync(join(src, "components")) ? listFiles(join(src, "components"), ".tsx") : [];
  const exported = new Set();
  if (existsSync(index)) {
    for (const m of readFileSync(index, "utf8").matchAll(/from\s+["']\.\/((?:components|patterns)\/[\w-]+)["']/g)) {
      exported.add(join(src, `${m[1]}.tsx`));
    }
  }
  // sourceFiles start from the system's metadata.sourceRoot when it has one (DSDS-11).
  const systemEntry = [...entries.values()].find(({ entry }) => entry.kind === "system");
  const sourceRoot = systemEntry?.entry.metadata?.sourceRoot;
  const isLocal = (href) => typeof href === "string" && !/^[a-z][a-z0-9+.-]*:/i.test(href);
  const hrefOf = (target) => (typeof target === "string" ? target : target?.href);
  const pointedAt = new Set();
  for (const { entry, file } of entries.values()) {
    const targets = [];
    if (entry.kind === "component") {
      if (!entry.sourceFiles?.length) report(file, `${entry.id}: a component needs sourceFiles`);
      const base = sourceRoot && isLocal(sourceRoot) ? resolvePath(dirname(systemEntry.file), sourceRoot) : dirname(file);
      for (const s of entry.sourceFiles ?? []) targets.push([base, hrefOf(s.file)]);
    }
    for (const r of entry.refs ?? []) if (r.rel === "source") targets.push([dirname(file), r.href]);
    for (const [base, href] of targets) {
      if (!isLocal(href)) continue;
      const path = resolvePath(base, href);
      if (!existsSync(path)) report(file, `${entry.id}: ${href} doesn't exist`);
      else pointedAt.add(path);
    }
    const isPattern = entry.kind === "entry" && relative(manifest, file).startsWith("patterns");
    if (isPattern) {
      const codeFields = ["sourceFiles", "traits", "imports"].filter((k) => entry[k] !== undefined);
      if ((entry.refs ?? []).some((r) => r.rel === "source")) codeFields.push("a rel: source ref");
      if (codeFields.length) report(file, `${entry.id}: a pattern has no code, so no ${codeFields.join(", ")}; anything with code is a component`);
    }
    if (entry.kind === "component" || isPattern) {
      const sections = entry.sections ?? [];
      if (entry.kind === "component" && !entry.traits?.length) report(file, `${entry.id}: a component needs traits for its variants, sizes and states`);
      for (const who of ["all", "agent"]) {
        if (!sections.some((s) => s.kind === "guidelines" && s.for === who)) report(file, `${entry.id}: needs a guidelines section for: ${who}`);
      }
      if (!sections.some((s) => s.kind === "definitions" && s.context === "anatomy")) {
        report(file, `${entry.id}: needs an anatomy (a definitions section with context: anatomy)`);
      }
    }
  }
  for (const f of codeFiles) {
    if (!exported.has(f)) report(f, `isn't exported from src/${relative(src, index)}`);
    if (!pointedAt.has(f)) report(f, "has no DSDS entry pointing at it (a component's sourceFiles)");
  }
  for (const f of exported) if (!existsSync(f)) report(index, `exports ./${relative(src, f).replace(/\.tsx$/, "")}, which doesn't exist`);

  // 15. Traits and props. The code says which values exist; the entry says what each is for. A trait
  // with no prop of its name, like a state or a choice between parts, has nothing to compare with.
  if (existsSync(index)) {
    const { components } = readApi(index, dir);
    const bare = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const { entry, file } of entries.values()) {
      if (entry.kind !== "component") continue;
      const base = sourceRoot && isLocal(sourceRoot) ? resolvePath(dirname(systemEntry.file), sourceRoot) : dirname(file);
      const sources = new Set((entry.sourceFiles ?? []).map((s) => hrefOf(s.file)).filter(isLocal).map((href) => resolvePath(base, href)));
      const parts = components.filter((c) => c.file && sources.has(join(dir, c.file)));
      const { partial = [], unset = {} } = entry.$extensions?.["slash.props"] ?? {};
      for (const id of [...partial, ...Object.keys(unset)]) {
        if (!(entry.traits ?? []).some((t) => t.id === id && t.kind === "enum")) report(file, `${entry.id}: slash.props names ${id}, which isn't one of its enum traits`);
      }
      for (const trait of (entry.traits ?? []).filter((t) => t.kind === "enum")) {
        const found = parts.flatMap((part) => part.props.filter((p) => p.values && bare(p.name) === bare(trait.id)).map((p) => ({ part: part.name, name: p.name, values: p.values.map(String) })));
        if (!found.length) continue;
        const documented = (trait.values ?? []).map((v) => String(v.id)).filter((v) => v !== String(unset[trait.id]));
        const taken = new Set(found.flatMap((p) => p.values));
        const unknown = documented.filter((v) => !taken.has(v));
        if (unknown.length) report(file, `${entry.id}: ${trait.id} lists ${unknown.join(", ")}, which ${found[0].part}'s ${found[0].name} doesn't take`);
        // Parts can share a prop's name with values of their own, like a row's color and a flag's:
        // the trait has to cover one of them whole.
        const missing = found.map((p) => ({ ...p, left: p.values.filter((v) => !documented.includes(v)) })).sort((a, b) => a.left.length - b.left.length)[0];
        if (missing.left.length && !partial.includes(trait.id)) report(file, `${entry.id}: ${trait.id} leaves out ${missing.left.join(", ")}, which ${missing.part}'s ${missing.name} takes`);
      }
    }
  }

  // 11. Spec trees. Branches group (`label`, `items`); each leaf is a case, linking to the example that
  // shows it (`example`, an id on the entry's page) and the test that checks it (`check`, a file), or
  // marked `none: true` when it doesn't apply. A missing link is a gap, not an error.
  const SPEC_FIELDS = new Set(["label", "items", "example", "check", "none"]);
  const exampleId = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  for (const { entry, file } of entries.values()) {
    for (const section of (entry.sections ?? []).filter((s) => s.kind === "slash.spec-tree")) {
      const cases = new Set();
      const walk = (items, path) => {
        for (const item of items) {
          const where = `${entry.id} spec tree ${[...path, item.label ?? "?"].join(" > ")}`;
          for (const key of Object.keys(item)) if (!SPEC_FIELDS.has(key)) report(file, `${where}: unknown field ${key}`);
          if (typeof item.label !== "string" || !item.label.trim()) report(file, `${where}: needs a label`);
          if ("items" in item) {
            if (!Array.isArray(item.items) || !item.items.length) report(file, `${where}: a branch needs cases; write None instead of leaving it empty`);
            if ("example" in item || "check" in item || "none" in item) report(file, `${where}: only a case takes example, check or none`);
            walk(Array.isArray(item.items) ? item.items : [], [...path, item.label]);
            continue;
          }
          cases.add(String(item.label));
          if (item.none && ("example" in item || "check" in item)) report(file, `${where}: a case that doesn't apply has no example or check`);
          if ("example" in item && !(typeof item.example === "string" && exampleId.test(item.example))) {
            report(file, `${where}: example is the id of an example on the page, like variants`);
          }
          if ("check" in item) {
            const href = hrefOf(item.check);
            if (!isLocal(href) || !existsSync(resolvePath(dirname(file), href))) report(file, `${where}: check ${href} doesn't exist`);
          }
        }
      };
      walk(section.items ?? [], []);
      const branches = (section.items ?? []).map((i) => String(i.label).toLowerCase());
      for (const need of ["Keyboard", "Errors"]) {
        if (!branches.includes(need.toLowerCase())) report(file, `${entry.id} spec tree: needs a ${need} branch; write None if nothing applies`);
      }
      // Enum values by id, on-or-off traits by name.
      for (const trait of entry.traits ?? []) {
        const expected = trait.kind === "enum" ? (trait.values ?? []).map((v) => String(v.id)) : [trait.name ?? trait.id];
        for (const c of expected) if (!cases.has(c)) report(file, `${entry.id} spec tree: no case for ${trait.id} ${c}`);
      }
    }
  }

  // 12. Versions and changelog
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const systemName = systemEntry?.entry.name ?? system;
  // An entry's past names, in metadata.aliases, still count: lines written before a rename keep them.
  const names = new Set(
    [...entries.values()]
      .filter(({ entry }) => entry.kind !== "token" && entry.kind !== "theme")
      .flatMap(({ entry }) => [entry.name, ...(entry.metadata?.aliases ?? [])]),
  );
  namesByPackage.set(pkg.name, { names, systemName });
  if (systemEntry && systemEntry.entry.metadata?.version !== pkg.version) {
    report(systemFile, `metadata.version is ${systemEntry.entry.metadata?.version}, but package.json says ${pkg.version}; pnpm ds:version keeps them together`);
  }
  const changelog = join(dir, "CHANGELOG.md");
  let releaseCount = 0;
  if (!existsSync(changelog)) {
    report(join(dir, "package.json"), "needs a CHANGELOG.md next to it");
  } else {
    const { releases, problems: found } = parseChangelog(readFileSync(changelog, "utf8"));
    releaseCount = releases.length;
    for (const p of found) report(changelog, `line ${p.line}: ${p.msg}`);
    if (!releases.some((r) => r.version === pkg.version)) report(changelog, `has no release for ${pkg.version}, the version in package.json`);
    for (const [i, r] of releases.entries()) {
      if (!r.date && !r.heading.includes("(unreleased)")) report(changelog, `line ${r.line}: ${r.version} has no date; pnpm ds:version adds it`);
      const above = releases[i - 1];
      if (above && compareVersions(above.version, r.version) <= 0) report(changelog, `line ${r.line}: ${r.version} goes above ${above.version}; newest first`);
      if (!r.changes.length) report(changelog, `line ${r.line}: ${r.version} lists no changes`);
      for (const c of r.changes) checkNames(changelog, `line ${c.line}`, c.raw, names, systemName, { history: true });
    }
  }

  console.log(`${system}: ${files.length} files, ${entries.size} entries, ${tokens.size} tokens, ${codeFiles.length} components, ${pkg.version} with ${releaseCount} release${releaseCount === 1 ? "" : "s"} in its changelog`);
}

// 13. Pending changesets
const changesets = pendingChangesets(root);
for (const cs of changesets) {
  if (cs.problem) {
    report(cs.file, cs.problem);
    continue;
  }
  const systemsNamed = [];
  for (const [name, bump] of Object.entries(cs.releases)) {
    if (!BUMPS.includes(bump) && bump !== "none") report(cs.file, `${name}: ${bump} isn't major, minor or patch`);
    if (namesByPackage.has(name)) systemsNamed.push(namesByPackage.get(name));
  }
  if (!systemsNamed.length) continue; // empty, or not a design system; Changesets checks the rest
  const names = new Set(systemsNamed.flatMap((s) => [...s.names]));
  const firstLine = cs.summary.split("\n")[0] ?? "";
  checkNames(cs.file, "summary", firstLine, names, systemsNamed[0].systemName);
}
if (changesets.length) console.log(`${changesets.length} pending changeset${changesets.length === 1 ? "" : "s"}`);

if (problems.length) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("ds:check passed");
