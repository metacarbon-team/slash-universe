// The rule that a prototype builds only with components: the system's, used as they are, or custom
// ones of its own, each in a blocks/ file with a topic on a components page, which the screens
// import too. So a change to a component shows everywhere it's used, and the canvas shows how much
// is new. A custom component that restyles or rebuilds a system one names it as its base, so
// reviewers can decide to add a prop to the original instead.
//
// Two halves:
//   1. analyzeComponents reads one file as it's written: the components it defines, the system's
//      components it gives look classes or a style to, and the plain elements it draws a surface on.
//      What it finds is kept with the file's imports.
//   2. componentProblems reads the whole draft's findings against its layout, for canvases_get and
//      versions_publish: each problem a line Claude can act on. Besides each file on its own, it
//      checks the draft as a whole: every block is imported by a screen, no component is defined
//      in two blocks, and each variant on a components page plays flows of its own.
//
// It reads code, it doesn't run it: classes built at runtime from variables can slip past.

import "server-only";
import { parse } from "acorn";
import type { FileComponents, RenderReport, Structure, StructureTopic } from "@/db/schema";
import { pagesOf } from "../structure";

// ---- Classes --------------------------------------------------------------------------

/** A surface: what makes a plain element look like a component of its own. */
const SURFACE = /^(border|rounded|shadow|ring|inset-ring|divide|material|outline)(-|$)/;
/** What changes a system component's look: its surface, fill, text and padding. Its variants and props do that. */
const LOOK = /^(bg|from|via|to|border|rounded|shadow|ring|inset-ring|divide|material|outline|fill|stroke|backdrop|opacity|typography|font|leading|tracking|p|px|py|pt|pr|pb|pl|ps|pe)(-|$)/;
/** text- classes that place or wrap text, not color or size it. */
const TEXT_LAYOUT = /^text-(left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$/;

/** A class without its variants (hover:, md:, dark:) and its ! or - marks. */
function utility(name: string) {
  return name.split(":").pop()!.replace(/^[!-]+/, "");
}

/** Classes that restyle a system component: the look its props and variants are for. */
export function lookClasses(classes: string[]) {
  return classes.filter((c) => {
    const u = utility(c);
    if (u === "outline-none") return false;
    if (u.startsWith("[")) return true;
    if (u.startsWith("text-")) return !TEXT_LAYOUT.test(u);
    return LOOK.test(u);
  });
}

/** Classes that draw a surface on a plain element, like a card's border and corners. */
export function surfaceClasses(classes: string[]) {
  return classes.filter((c) => {
    const u = utility(c);
    return u !== "outline-none" && SURFACE.test(u);
  });
}

// ---- 1. One file ------------------------------------------------------------------------

type Node = { type: string; start: number; end: number; [key: string]: unknown };
const JSX_CALLS = new Set(["jsx", "jsxs", "jsxDEV"]);

function walk(node: unknown, visit: (n: Node) => void) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  const n = node as Node;
  if (typeof n.type === "string") visit(n);
  for (const [k, value] of Object.entries(n)) if (k !== "type" && value && typeof value === "object") walk(value, visit);
}

/** Every string written in an expression: a className's literal, template or cn(...) arguments. */
function strings(node: unknown): string[] {
  const out: string[] = [];
  walk(node, (n) => {
    if (n.type === "Literal" && typeof n.value === "string") out.push(n.value);
    if (n.type === "TemplateElement") out.push(String((n.value as { cooked?: string }).cooked ?? ""));
  });
  return out.flatMap((s) => s.split(/\s+/)).filter(Boolean);
}

/** A JSX element's type as written: "div", "Button", "Card.Body". */
function elementName(node: Node): string | null {
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  if (node.type === "Identifier") return node.name as string;
  if (node.type === "MemberExpression") {
    const object = elementName(node.object as Node);
    const property = (node.property as Node).type === "Identifier" ? ((node.property as Node).name as string) : null;
    return object && property ? `${object}.${property}` : null;
  }
  return null;
}

function containsJsx(node: unknown) {
  let found = false;
  walk(node, (n) => {
    if (n.type === "CallExpression" && (n.callee as Node).type === "Identifier" && JSX_CALLS.has((n.callee as Node).name as string)) found = true;
  });
  return found;
}

/** The function a const holds, through memo(...) or forwardRef(...). */
function functionOf(init: Node | null): Node | null {
  if (!init) return null;
  if (init.type === "ArrowFunctionExpression" || init.type === "FunctionExpression") return init;
  if (init.type === "CallExpression") {
    const [first] = init.arguments as Node[];
    return first ? functionOf(first) : null;
  }
  return null;
}

/** The line in the source where `needle` first shows as a whole word or class, from 1; 1 when it doesn't. */
function lineOf(source: string, needle: string) {
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(?<![\\w:-])${escaped}(?![\\w-])`).exec(source);
  return match ? source.slice(0, match.index).split("\n").length : 1;
}

/**
 * What one draft file builds with. Reads the file through esbuild (no bundling) to plain JS with
 * jsx() calls, then walks it. `system` is the package the canvas is on, like slash-app.
 */
export async function analyzeComponents(path: string, source: string, system: string): Promise<FileComponents> {
  const facts: FileComponents = { defines: [], restyled: [], drawn: [], uses: [] };
  if (!path.endsWith(".tsx")) return facts;
  const esbuild = await import("esbuild");
  const { code } = await esbuild.transform(source, { loader: "tsx", jsx: "automatic", format: "esm", target: "es2022", sourcefile: path });
  const ast = parse(code, { ecmaVersion: "latest", sourceType: "module" }) as unknown as { body: Node[] };

  // The system's components, by the names this file gives them.
  const runtime = `@slash-universe/${system}`;
  const systemNames = new Map<string, string>();
  facts.reads = false;
  for (const node of ast.body) {
    if (node.type === "ImportDeclaration" && (node.source as Node).value === "@slash-universe/prototype-kit") {
      facts.reads ||= (node.specifiers as Node[]).some((s) => s.type === "ImportSpecifier" && (s.imported as Node).name === "useControls");
    }
    if (node.type !== "ImportDeclaration" || (node.source as Node).value !== runtime) continue;
    for (const spec of node.specifiers as Node[]) {
      const local = (spec.local as Node).name as string;
      if (spec.type === "ImportSpecifier") systemNames.set(local, ((spec.imported as Node).name as string) ?? local);
      else systemNames.set(local, local);
    }
  }

  facts.uses = [...new Set(systemNames.values())].filter((name) => /^[A-Z]/.test(name)).sort();

  // Its own components: capitalized functions at the top that return JSX.
  const exported = new Set<string>();
  let defaultName: string | null = null;
  for (const node of ast.body) {
    if (node.type === "ExportNamedDeclaration" && node.specifiers) {
      for (const spec of node.specifiers as Node[]) {
        const local = (spec.local as Node).name as string;
        exported.add(local);
        if ((spec.exported as Node).name === "default") defaultName = local;
      }
    }
    if (node.type === "ExportDefaultDeclaration") {
      const d = node.declaration as Node;
      if (d.type === "Identifier") defaultName = d.name as string;
      else if (d.id) defaultName = (d.id as Node).name as string;
    }
  }
  for (const top of ast.body) {
    const isExport = top.type === "ExportNamedDeclaration" || top.type === "ExportDefaultDeclaration";
    const node = isExport ? (top.declaration as Node | null) : top;
    if (!node) continue;
    const found: { name: string; fn: Node }[] = [];
    if (node.type === "FunctionDeclaration" && node.id) found.push({ name: (node.id as Node).name as string, fn: node });
    if (node.type === "VariableDeclaration") {
      for (const d of node.declarations as Node[]) {
        const fn = functionOf(d.init as Node | null);
        if ((d.id as Node).type === "Identifier" && fn) found.push({ name: (d.id as Node).name as string, fn });
      }
    }
    for (const { name, fn } of found) {
      if (!/^[A-Z]/.test(name) || !containsJsx(fn.body)) continue;
      const line = source.includes(`function ${name}`) ? lineOf(source, `function ${name}`) : lineOf(source, `${name} =`);
      facts.defines.push({ name, exported: isExport || exported.has(name), default: name === defaultName, line });
    }
  }

  // Each element it draws: a system component restyled, or a plain element given a surface.
  walk(ast, (n) => {
    if (n.type !== "CallExpression" || (n.callee as Node).type !== "Identifier" || !JSX_CALLS.has((n.callee as Node).name as string)) return;
    const [type, props] = n.arguments as Node[];
    const name = type ? elementName(type) : null;
    if (!name || !props || props.type !== "ObjectExpression") return;
    let classes: string[] = [];
    let style = false;
    for (const prop of props.properties as Node[]) {
      if (prop.type !== "Property") continue;
      const key = (prop.key as Node).type === "Identifier" ? ((prop.key as Node).name as string) : String((prop.key as Node).value);
      if (key === "className") classes = strings(prop.value);
      if (key === "style") style = true;
    }
    const root = name.split(".")[0];
    if (systemNames.has(root)) {
      const look = lookClasses(classes);
      if (!look.length && !style) return;
      const component = [systemNames.get(root)!, ...name.split(".").slice(1)].join(".");
      facts.restyled.push({ component, classes: look, style, line: lineOf(source, look[0] ?? `<${name}`) });
    } else if (/^[a-z]/.test(name)) {
      const surface = surfaceClasses(classes);
      if (surface.length) facts.drawn.push({ tag: name, classes: surface, line: lineOf(source, surface[0]) });
    }
  });
  return facts;
}

// ---- 2. The whole draft ------------------------------------------------------------------

type DraftFileFacts = { path: string; components?: FileComponents; imports?: string[] };

/** A file's path without its extension, the way imports name it. */
const stemOf = (path: string) => path.replace(/\.[^./]+$/, "");

/** The files some files reach through their imports, blocks that import blocks included. */
function reachedFrom(files: DraftFileFacts[], start: DraftFileFacts[]) {
  const byStem = new Map(files.map((f) => [stemOf(f.path), f]));
  const reached = new Set<string>();
  const queue = [...start];
  while (queue.length) {
    const file = queue.pop()!;
    for (const stem of file.imports ?? []) {
      const next = byStem.get(stem) ?? byStem.get(`${stem}/index`);
      if (next && !reached.has(next.path)) {
        reached.add(next.path);
        queue.push(next);
      }
    }
  }
  return reached;
}

/** A topic and every part under it, on its page. */
function treeOf(root: StructureTopic, topics: StructureTopic[]) {
  const tree = [root];
  for (let i = 0; i < tree.length; i++) tree.push(...topics.filter((t) => t.parent === tree[i].key));
  return tree;
}

const flowsOf = (tree: StructureTopic[]) => new Set(tree.flatMap((t) => t.sections.map((s) => s.flow)));

/** The components pages' topics, with the block each names. */
function componentTopics(structure: Structure): StructureTopic[] {
  return pagesOf(structure)
    .filter((p) => p.kind === "components")
    .flatMap((p) => p.topics);
}

/** A system component's entry, as base names it: Card.Body is a part of Card. */
const entryOf = (name: string) => name.split(".")[0].toLowerCase().replace(/[^a-z0-9]/g, "");

/** What people pick an option with. In a playground, that's the settings panel's job. */
const PICKERS = new Set(["Checkbox", "Radio", "RadioGroup", "SegmentedControl", "Select", "Switch", "Tabs", "ToggleGroup"]);

/** A title's words, for telling whether two names mean the same: "Raised composer" has raised and composer. */
const wordsOf = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/**
 * What's wrong with a component's playground: the settings panel holds every choice, a whole
 * component's parts can be turned on and off, and a variant's playground shows only that variant.
 */
function playgroundProblems(t: StructureTopic, topics: StructureTopic[], files: DraftFileFacts[]): string[] {
  const controls = t.spec?.controls ?? [];
  if (!controls.length || !t.sections.some((s) => s.kind === "prototype")) return [];
  const problems: string[] = [];

  // Only when every screen's been read since useControls was looked for.
  const screens = files.filter((f) => f.path.startsWith("screens/"));
  const block = files.find((f) => f.path === t.block);
  if (block && screens.every((f) => f.components?.reads !== undefined)) {
    const stem = stemOf(block.path);
    const playgrounds = screens.filter((f) => f.components!.reads && (f.imports ?? []).some((i) => i === stem));
    // width sets the slot, not the component, so no screen reads it.
    if (!playgrounds.length && controls.some((c) => c.prop !== "width")) problems.push(`${t.key} has settings, but no screen that imports ${t.block} reads them. Its playground's screen takes them from useControls() and passes them to the component.`);
    for (const f of playgrounds) {
      const pickers = (f.components!.uses ?? []).filter((u) => PICKERS.has(u));
      if (pickers.length) problems.push(`${f.path} is a playground's screen and draws its own ${pickers.join(" and ")}. Everything people can choose is a setting: add it to ${t.key}'s controls (specs_set) and read it with useControls().`);
    }
  }

  if (topics.some((p) => p.parent === t.key) && !controls.some((c) => c.type === "boolean")) {
    problems.push(`${t.key} is made of parts, but no setting turns one on or off. Add a boolean control for each part that can come and go, and put that part's own states under it.`);
  }

  // The root's variants: its settings can't offer what the lettered variants already show side by side.
  let root = t;
  for (let up = topics.find((p) => p.key === root.parent); up; up = topics.find((p) => p.key === root.parent)) root = up;
  const first = root.variant?.of ?? root.key;
  const titles = topics.filter((p) => p.variant && (p.key === first || p.variant.of === first)).map((p) => wordsOf(p.variant!.title));
  for (const c of controls) {
    if (c.type !== "enum" || titles.length < 2) continue;
    // A word of one variant's title that the others don't have, like raised in Raised composer.
    const matched = titles.filter((words, i) => {
      const own = words.filter((w) => !titles.some((other, j) => j !== i && other.includes(w)));
      return (c.options ?? []).some((o) => wordsOf(o).some((w) => own.includes(w)));
    });
    if (matched.length > 1) problems.push(`${t.key}'s setting ${c.label} switches between the page's variants. Each variant has its own tree and playground, so take it out and show only this variant's look here.`);
  }
  return problems;
}

/** What a report keeps of a flow, by recordRenderReport: a longer one's later steps can't be checked. */
const REPORT_STEPS = 30;
const REPORT_KEY = 60;

/** The states a component's anatomy names that its flows don't have, so another would be drawn instead. */
function anatomyProblems(t: StructureTopic, flows: RenderReport["flows"] | null): string[] {
  return (t.spec?.anatomy?.states ?? []).flatMap((ref) => {
    const [key, step] = ref.split("/");
    const section = t.sections.find((s) => s.key === key && s.kind === "flow");
    if (!section) return [`${t.key}'s anatomy names the state ${ref}, but it has no Flow section ${key} now. Change the state (specs_set) or bring the section back (sections_set).`];
    const steps = flows?.find((f) => f.file === section.flow)?.steps;
    if (!steps || steps.length >= REPORT_STEPS || steps.some((s) => s.key === step.slice(0, REPORT_KEY))) return [];
    return [`${t.key}'s anatomy names the state ${ref}, but ${section.flow} has no step ${step}. Steps: ${steps.map((s) => s.key).join(", ") || "none"}.`];
  });
}

/**
 * What each component's spec page is missing. Every section is there on every component: a playground
 * with settings, its parts, its states, its anatomy and its behavior. A part named as a system
 * component has to be one the block uses, so reviewers can trust what's new and what isn't.
 */
function specProblems(topics: StructureTopic[], files: DraftFileFacts[], system: string, flows: RenderReport["flows"] | null): string[] {
  const problems: string[] = [];
  for (const t of topics) {
    const missing = [
      t.sections.some((s) => s.kind === "prototype") ? null : "a playground (a Prototype section, sections_set)",
      t.sections.some((s) => s.kind === "flow") ? null : "states (a Flow section, sections_set)",
      t.spec?.controls?.length ? null : "the playground's settings (controls, specs_set)",
      t.spec?.parts?.length ? null : "parts (specs_set)",
      t.spec?.anatomy?.items.length ? null : "anatomy (specs_set)",
      t.spec?.behavior?.length ? null : "behavior (specs_set)",
    ].filter(Boolean);
    if (missing.length) problems.push(`${t.key}'s spec page is missing ${missing.join("; ")}. Every component's page has them all.`);
    problems.push(...playgroundProblems(t, topics, files), ...anatomyProblems(t, flows));

    const file = files.find((f) => f.path === t.block);
    if (!file?.components?.uses) continue;
    const within = reachedFrom(files, [file]);
    const uses = files.filter((f) => f === file || within.has(f.path)).flatMap((f) => f.components?.uses ?? []);
    for (const part of t.spec?.parts ?? []) {
      if (!part.component) continue;
      const name = entryOf(part.component);
      if (!uses.some((u) => entryOf(u).startsWith(name))) {
        problems.push(`${t.key}'s part ${part.name} says it's ${system}'s ${part.component}, but ${file.path} doesn't use it. Use the component there, or leave component out so the part shows as new.`);
      }
    }
  }
  return problems;
}

/**
 * Where the draft breaks the rule, as lines Claude can act on. `files` need their findings; a file
 * written before they were kept has none, and the caller reads it first. `flows` is what the frames
 * found in these same files, when they've rendered: the steps each flow has.
 */
export function componentProblems(files: DraftFileFacts[], structure: Structure, system: string, flows: RenderReport["flows"] | null = null): string[] {
  const problems: string[] = [];
  const paths = new Set(files.map((f) => f.path));
  const topics = componentTopics(structure);
  const topicsOf = (path: string) => topics.filter((t) => t.block === path);
  const blocksPage = `a topic on a components page (topics_set with block: "<the file>")`;

  for (const t of topics) {
    if (!t.block) problems.push(`The components page's topic ${t.key} names no block. Give it block: the blocks/ file of the component it shows, the same one the screens import.`);
    else if (!paths.has(t.block)) problems.push(`Topic ${t.key} names ${t.block} as its block, which isn't in the draft. Write it, or change the topic's block.`);
  }

  problems.push(...specProblems(topics, files, system, flows));

  for (const file of files) {
    const facts = file.components;
    if (!facts) continue;
    const screen = file.path.startsWith("screens/");
    const block = file.path.startsWith("blocks/");
    if (!screen && !block) continue;

    if (screen) {
      // A screen composes: its default export is the screen, and everything in it comes from the system or a block.
      for (const d of facts.defines.filter((d) => !d.default)) {
        problems.push(`${file.path}:${d.line}: defines ${d.name}, a component of its own inside a screen. Move it to its own blocks/ file, with ${blocksPage}, and import it here; or use a ${system} component.`);
      }
      for (const r of facts.restyled) {
        const what = [r.classes.length ? r.classes.join(" ") : null, r.style ? "a style" : null].filter(Boolean).join(" and ");
        problems.push(`${file.path}:${r.line}: restyles ${system}'s ${r.component} with ${what}. Use its props and variants, with className for layout only; or make a block based on it, with ${blocksPage} and base: "${r.component.split(".")[0]}".`);
      }
      for (const d of facts.drawn) {
        problems.push(`${file.path}:${d.line}: draws a ${d.tag} with ${d.classes.join(" ")}: a component built by hand. Use a ${system} component, or move it to a block with ${blocksPage}.`);
      }
      continue;
    }

    // A block is one custom component, shown on a components page.
    const components = facts.defines.filter((d) => d.exported);
    if (!components.length) continue;
    const named = topicsOf(file.path);
    if (!named.length) {
      problems.push(`${file.path} is a component (${components.map((c) => c.name).join(", ")}) with no topic on a components page. Show it there: ${blocksPage}, its playground and states, so reviewers see it and every screen uses the same one.`);
      continue;
    }
    // A block based on a component may wrap it without restyling it; one that restyles names what it changes.
    const restyled = new Set(facts.restyled.map((r) => entryOf(r.component)));
    for (const t of named) {
      if (t.base && facts.restyled.length && !restyled.has(entryOf(t.base))) {
        problems.push(`Topic ${t.key} says ${file.path} is based on ${t.base}, but it restyles ${[...new Set(facts.restyled.map((r) => r.component))].join(", ")}. Name the one it changes as base.`);
      }
      if (!t.base && facts.restyled.length) {
        const first = facts.restyled[0];
        problems.push(`${file.path}:${first.line}: restyles ${system}'s ${first.component}, but topic ${t.key} names no base. Give it base: "${first.component.split(".")[0]}", so reviewers see the original beside it and can choose a new prop instead.`);
      }
    }
  }

  // One copy of each component, and the screens use it: a block no screen imports is a leftover or a second copy.
  const reached = reachedFrom(files, files.filter((f) => f.path.startsWith("screens/")));
  const definedIn = new Map<string, string[]>();
  for (const file of files) {
    if (!file.path.startsWith("blocks/") || !file.components) continue;
    const components = file.components.defines.filter((d) => d.exported);
    if (!components.length) continue;
    for (const c of components) definedIn.set(c.name, [...(definedIn.get(c.name) ?? []), file.path]);
    if (file.imports && !reached.has(file.path)) {
      problems.push(`${file.path} (${components.map((c) => c.name).join(", ")}) isn't imported by any screen, even through another block. The screens and the components page use the same blocks: import it where the screens draw it, or remove it with screens_write remove: true.`);
    }
  }
  for (const [name, paths] of definedIn) {
    if (paths.length > 1) problems.push(`${name} is defined in ${paths.join(" and ")}. Keep one, export it from there, and import it everywhere, so a change to it shows everywhere it's used.`);
  }

  // Each variant shows what's its own: a variant whose tree plays only the first variant's flows shows nothing new.
  for (const page of pagesOf(structure).filter((p) => p.kind === "components")) {
    for (const v of page.topics.filter((t) => t.variant?.of)) {
      const first = page.topics.find((t) => t.key === v.variant!.of);
      if (!first) continue;
      const own = flowsOf(treeOf(v, page.topics));
      const theirs = flowsOf(treeOf(first, page.topics));
      if (own.size && [...own].every((f) => theirs.has(f))) {
        problems.push(`Variant ${v.key} plays only flows from variant ${first.key}'s tree, so it shows nothing of its own. Give it flows that render it in its own look: its own Prototype and states, where it differs.`);
      }
    }
  }
  return problems;
}
