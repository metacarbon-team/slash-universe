// Converts one draft file the moment Claude writes it. Claude's code never runs here: esbuild only
// reads it, twice.
//
//   1. The check. Every import must be one a prototype may make (React, the system's runtime, the
//      kit, Phosphor's icons, or the draft's own files), and every name it imports from a package
//      must be one that package exports. Packages are stand-ins that export their names as strings,
//      so the bundle that comes out also says which icons the file really uses.
//   2. The module. Packages stay imports for the frame's import map. The draft's own files become
//      @draft/<path>, and icons come one module each from @phosphor-icons/react/icons/<Name>, so
//      a frame loads only the icons its draft uses.
//
// Problems go back to Claude as text, with the line and column.

import "server-only";
import { parse } from "acorn";
import type { FileImports } from "@/db/schema";
import { analyzeComponents } from "./components";
import { exportsOf, ICONS_PACKAGE, iconNames } from "./runtimes";

export type Compiled = { module: string; imports: FileImports; classes: string[] };

/** Conversion or import problems, each a line Claude can act on. */
export class CompileError extends Error {
  constructor(readonly problems: string[]) {
    super(problems.join("\n"));
  }
}

/** The draft folders, and what each holds. */
export const DRAFT_DIRS = { screens: "screens", blocks: "custom components, each with a topic on a components page", flows: "flows", mocks: "mocks: seed data, scenarios and handlers" } as const;

const SEGMENT = "[A-Za-z0-9][A-Za-z0-9_-]*";
const DRAFT_PATH = new RegExp(`^(screens|blocks|flows|mocks)/(${SEGMENT}/){0,3}${SEGMENT}\\.(tsx|ts)$`);

/** Why a path can't be a draft file, or null when it can. */
export function pathProblem(path: string, dirs: (keyof typeof DRAFT_DIRS)[]): string | null {
  if (!DRAFT_PATH.test(path) || path.length > 140) {
    return `${path} isn't a draft path. Use ${dirs.map((d) => `${d}/`).join(", ")} then up to three folders and a file name: letters, numbers, - and _, ending in .tsx or .ts, like screens/action-center/List.tsx.`;
  }
  const dir = path.split("/")[0] as keyof typeof DRAFT_DIRS;
  if (!dirs.includes(dir)) return `${path} belongs in ${dirs.map((d) => `${d}/`).join(" or ")} for this tool.`;
  return null;
}

/** A draft path without its extension: screens/action-center/List. What @draft/ imports name. */
export const stem = (path: string) => path.replace(/\.(tsx|ts)$/, "");

/** A relative import from a draft file, as the draft path it means (without extension), or null if it leaves the draft. */
export function resolveRelative(from: string, specifier: string): string | null {
  const parts = from.split("/").slice(0, -1);
  for (const segment of specifier.split("/")) {
    if (segment === "." || segment === "") continue;
    if (segment === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else parts.push(segment);
  }
  const target = parts.join("/").replace(/\.(tsx|ts|jsx|js)$/, "");
  return /^(screens|blocks|flows|mocks)(\/|$)/.test(target) ? target : null;
}

const MARK = "@@uses@@";
const RESERVED = new Set("break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static await implements interface package private protected public".split(" "));
const IDENTIFIER = { test: (name: string) => /^[A-Za-z_$][\w$]*$/.test(name) && !RESERVED.has(name) };
const ALLOWED = "react, @slash-universe/<system>, @slash-universe/prototype-kit, @phosphor-icons/react, and the draft's own files (./ or ../)";

type Message = { text: string; location?: { file: string; line: number; column: number; lineText: string } | null };

function describe(messages: Message[]) {
  return messages.map((m) => {
    const text = m.text.replace(/"(stub|draft):/g, '"').replace(/No matching export in "([^"]+)" for import "([^"]+)"/, "$1 has no export named $2");
    if (!m.location) return text;
    const { file, line, column, lineText } = m.location;
    return `${file.replace(/^(stub|draft):/, "")}:${line}:${column + 1}: ${text}\n    ${lineText.trim()}`;
  });
}

/** A stand-in for a package: every name it exports, as a string that says which it is. */
function stubModule(specifier: string, system: string) {
  const names = (exportsOf(specifier, system) ?? []).filter((n) => IDENTIFIER.test(n));
  const lines = names.map((n) => `export const ${n} = ${JSON.stringify(`${MARK}${specifier}${MARK}${n}`)};`);
  if (specifier.startsWith("react")) lines.push(`export default ${JSON.stringify(`${MARK}${specifier}${MARK}default`)};`);
  return lines.join("\n");
}

/** Converts a draft file, or throws a CompileError with what to fix. */
export async function compileDraftFile(path: string, source: string, system: string): Promise<Compiled> {
  const esbuild = await import("esbuild");
  const loader = path.endsWith(".tsx") ? "tsx" : "ts";
  const stdin = { contents: source, loader, sourcefile: path, resolveDir: "/" } as const;
  // From "/", so locations read screens/List.tsx:3:9.
  const common = { absWorkingDir: "/", bundle: true, write: false, format: "esm", platform: "browser", target: "es2022", jsx: "automatic", logLevel: "silent", charset: "utf8" } as const;
  const runtimePackage = `@slash-universe/${system}`;

  // ---- 1. The check -------------------------------------------------------------------
  const problems: string[] = [];
  const drafts = new Set<string>();
  let checked;
  try {
    checked = await esbuild.build({
      ...common,
      stdin,
      plugins: [
        {
          name: "allowed-imports",
          setup(build) {
            build.onResolve({ filter: /.*/ }, (args) => {
              const spec = args.path;
              if (args.kind === "require-call" || args.kind === "require-resolve") {
                problems.push(`${path}: require("${spec}") isn't allowed; use import.`);
                return { path: spec, external: true };
              }
              if (spec.startsWith("./") || spec.startsWith("../")) {
                const target = resolveRelative(path, spec);
                if (!target) problems.push(`${path}: "${spec}" leaves the draft. Import only from screens/, blocks/, flows/ and mocks/.`);
                else drafts.add(target);
                return { path: spec, external: true };
              }
              if (!exportsOf(spec, system)) {
                const hint = spec.startsWith("@phosphor-icons/react/") ? ` Import icons from "${ICONS_PACKAGE}" by name.` : spec.startsWith("@slash-universe/") && spec !== runtimePackage ? ` This canvas is on ${runtimePackage}.` : "";
                problems.push(`${path}: "${spec}" isn't available to prototypes. Import only from ${ALLOWED.replace("<system>", system)}.${hint}`);
                return { path: spec, external: true };
              }
              return { path: spec, namespace: "stub" };
            });
            build.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({ contents: stubModule(args.path, system), loader: "js" }));
          },
        },
      ],
    });
  } catch (error) {
    const failure = error as { errors?: Message[] };
    if (!failure.errors) throw error;
    throw new CompileError([...problems, ...describe(failure.errors)]);
  }
  if (problems.length) throw new CompileError(problems);

  // Which icons the file really uses: the stand-ins it kept.
  const icons = iconNames();
  const used = new Set<string>();
  let iconContext = false;
  const pattern = new RegExp(`${MARK}${ICONS_PACKAGE.replace(/[/@]/g, "\\$&")}${MARK}(\\w+)`, "g");
  for (const [, name] of checked.outputFiles[0].text.matchAll(pattern)) {
    if (name === "IconContext") iconContext = true;
    else used.add(icons.has(name) ? name : name.replace(/Icon$/, ""));
  }
  if (used.size > 150) throw new CompileError([`${path}: imports every icon. Import icons by name: import { Check, X } from "${ICONS_PACKAGE}".`]);

  // ---- 2. The module ------------------------------------------------------------------
  const iconModule = [
    ...[...used].sort().map((n) => `export { ${n}, ${n}Icon } from "${ICONS_PACKAGE}/icons/${n}";`),
    ...(iconContext ? [`export { IconContext } from "${ICONS_PACKAGE}/lib/IconBase";`] : []),
  ].join("\n");
  const built = await esbuild.build({
    ...common,
    stdin,
    plugins: [
      {
        name: "import-map",
        setup(build) {
          build.onResolve({ filter: /.*/ }, (args) => {
            if (args.namespace === "icons") return { path: args.path, external: true };
            if (args.path === ICONS_PACKAGE) return { path: ICONS_PACKAGE, namespace: "icons" };
            if (args.path.startsWith("./") || args.path.startsWith("../")) return { path: `@draft/${resolveRelative(path, args.path)}`, external: true };
            return { path: args.path, external: true };
          });
          build.onLoad({ filter: /.*/, namespace: "icons" }, () => ({ contents: iconModule, loader: "js" }));
        },
      },
    ],
  });

  // A computed import() would load whatever URL it was given: browsers don't hold dynamic imports to
  // the frame's policy as they do script tags. Every import names its module as a string, so the
  // allowlist above has seen it.
  const output = built.outputFiles[0].text;
  if (computedImports(output)) {
    throw new CompileError([`${path}: import() takes the module's name as a plain string, like import("./Panel"); this file computes one. Import it at the top of the file instead.`]);
  }

  // What it builds with, for the components rule. A file it can't read still saves; the rule then reads it at the check.
  const components = await analyzeComponents(path, source, system).catch(() => undefined);
  return {
    module: `// ${path}\n${output}`,
    imports: { draft: [...drafts].sort(), icons: [...used].sort(), ...(components ? { components } : {}) },
    classes: candidates(source),
  };
}

/**
 * The check before a publish: the whole draft, built as one bundle from an entry that imports every
 * screen, flow and mock, against the runtimes' exports. Each file was checked alone as it was
 * written; this catches what only shows between files, like a block that no longer exports what a
 * screen imports, or a file that imports one taken out of the draft. Throws a CompileError.
 */
export async function checkDraft(files: { path: string; source: string }[], system: string): Promise<void> {
  const esbuild = await import("esbuild");
  const byPath = new Map(files.map((f) => [f.path, f]));
  const byStem = new Map<string, string>();
  for (const f of files) {
    const s = stem(f.path);
    byStem.set(s, f.path);
    if (s.endsWith("/index")) byStem.set(s.slice(0, -"/index".length), f.path);
  }
  const entries = files.filter((f) => /^(screens|flows|mocks)\//.test(f.path));
  const entry = [
    ...entries.map((f, i) => `import * as m${i} from ${JSON.stringify(`@draft/${f.path}`)};`),
    `export default [${entries.map((_, i) => `m${i}`).join(", ")}];`,
  ].join("\n");

  try {
    await esbuild.build({
      absWorkingDir: "/",
      bundle: true,
      write: false,
      format: "esm",
      platform: "browser",
      target: "es2022",
      jsx: "automatic",
      logLevel: "silent",
      charset: "utf8",
      stdin: { contents: entry, loader: "js", sourcefile: "the prototype", resolveDir: "/" },
      plugins: [
        {
          name: "whole-draft",
          setup(build) {
            build.onResolve({ filter: /^@draft\// }, (args) => ({ path: args.path.slice("@draft/".length), namespace: "draft" }));
            build.onResolve({ filter: /^\.\.?\// }, (args) => {
              const target = args.namespace === "draft" ? resolveRelative(args.importer, args.path) : null;
              const path = target ? byStem.get(target) : undefined;
              if (!path) return { errors: [{ text: `"${args.path}" isn't in the draft. Write it, or change the import.` }] };
              return { path, namespace: "draft" };
            });
            build.onResolve({ filter: /.*/ }, (args) => {
              if (!exportsOf(args.path, system)) return { errors: [{ text: `"${args.path}" isn't available to prototypes. Import only from ${ALLOWED.replace("<system>", system)}.` }] };
              return { path: args.path, namespace: "stub" };
            });
            build.onLoad({ filter: /.*/, namespace: "draft" }, (args) => {
              const file = byPath.get(args.path);
              if (!file) return { errors: [{ text: `${args.path} isn't in the draft.` }] };
              return { contents: file.source, loader: file.path.endsWith(".tsx") ? "tsx" : "ts", resolveDir: "/" };
            });
            build.onLoad({ filter: /.*/, namespace: "stub" }, (args) => ({ contents: stubModule(args.path, system), loader: "js" }));
          },
        },
      ],
    });
  } catch (error) {
    const failure = error as { errors?: Message[] };
    if (!failure.errors) throw error;
    throw new CompileError(describe(failure.errors));
  }
}

/** How many import() calls in a module don't name their module as a plain string. */
function computedImports(code: string): number {
  const ast = parse(code, { ecmaVersion: "latest", sourceType: "module" });
  let count = 0;
  const visit = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const n = node as { type?: string; source?: { type?: string; value?: unknown; expressions?: unknown[] } };
    if (n.type === "ImportExpression") {
      const s = n.source;
      const plain = (s?.type === "Literal" && typeof s.value === "string") || (s?.type === "TemplateLiteral" && s.expressions?.length === 0);
      if (!plain) count++;
    }
    for (const value of Object.values(n)) if (value && typeof value === "object") visit(value);
  };
  visit(ast);
  return count;
}

const SEPARATOR = /[\s"'`{}();,<>=]/;
const CANDIDATE = /^[!-]?[a-z@[*][\w\-:/.[\]#%!&*+@]*$/;
// Inside brackets an arbitrary value may also hold calc(), var(), commas and quotes.
const ARBITRARY = /^[!-]?[a-z@[*][\w\-:/.#%!&*+@]*(\[[^\s\]]+\][\w\-:/.#%!&*+@]*)+$/;

/**
 * Words in a file that may be class names, for the Tailwind pass. Tailwind ignores the rest. A
 * separator inside [...] doesn't end the word, so h-[calc(100dvh-1rem)] and
 * shadow-[0_1px_0_var(--x),0_0_0_1px_var(--y)] reach Tailwind whole.
 */
export function candidates(source: string): string[] {
  const found = new Set<string>();
  const add = (word: string) => {
    if (word.length > 1 && word.length <= 300 && (CANDIDATE.test(word) || ARBITRARY.test(word))) found.add(word);
  };
  let word = "";
  let depth = 0;
  for (const ch of source) {
    if (ch === "[") depth++;
    else if (ch === "]" && depth > 0) depth--;
    // A line break always ends a word, so an unclosed [ can't swallow the rest of the file.
    if (ch === "\n" || (depth === 0 && SEPARATOR.test(ch)) || (depth > 0 && /\s/.test(ch))) {
      add(word);
      word = "";
      depth = 0;
    } else {
      word += ch;
    }
    if (found.size >= 3000) break;
  }
  add(word);
  return [...found].sort();
}

/** The prototype's own classes as CSS, from every file's candidates, against the system's theme. */
export async function prototypeCss(tailwindInput: string, classes: Iterable<string>): Promise<string> {
  const { compile } = await import("tailwindcss");
  // A fresh compiler each time: build() keeps every class it has seen.
  const compiler = await compile(tailwindInput, {
    base: "/",
    loadStylesheet: async (id: string) => {
      throw new Error(`The prototype's Tailwind input can't import ${id}.`);
    },
  });
  return compiler.build([...new Set(classes)]);
}
