// What a package's TypeScript says it takes: each component's props, and each function's signature.
// The code is the source of what exists; a DSDS entry says what it's for. pnpm ds:publish keeps
// these with the runtime's index, so ds_get_entry gives Claude the props of the version it builds
// on, and pnpm ds:check compares an entry's variants and sizes with them.
//
// Only a component's own props and its library's (Base UI, React Aria) are kept. What every element
// takes, like id and onFocus, comes from React's types and would bury them.

import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
// The app's TypeScript: the systems have none of their own.
const ts = createRequire(join(root, "apps", "universe", "package.json"))("typescript");

const OPTIONS = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  resolveJsonModule: true,
};

/** A component's name, like Table or XClose; a constant, like TODAY, has no lowercase. */
const COMPONENT = /^[A-Z][A-Za-z0-9]*[a-z]/;
/** React's types, and the DOM's: what any element takes. */
const EVERY_ELEMENT = /[\\/]node_modules[\\/](@types[\\/]react|csstype|typescript)[\\/]|[\\/]@react-types[\\/]shared[\\/]/;
/** Longer than this, a type is cut: its name says enough. */
const TYPE_LENGTH = 400;
/** What ReactNode prints as once undefined is taken off it. */
const REACT_NODE = /string \| number \| bigint \| boolean \| (?:React\.)?ReactElement<.*? \| Promise<(?:React\.)?AwaitedReactNode>/g;
/** A type from a package prints with where it's from: import("…").Icon is Icon. */
function shorten(type) {
  const short = type.replace(/import\("[^"]*"\)\./g, "").replace(REACT_NODE, "ReactNode");
  return short.length > TYPE_LENGTH ? `${short.slice(0, TYPE_LENGTH)}…` : short;
}
const listed = (values) => values.map((v) => JSON.stringify(v)).join(" | ");

/**
 * Reads the names an entry file exports. Returns `components`, each with its source file and props,
 * a compound component's parts by their full name (Table.Row); and `functions`, each with its
 * signature. A class or an object of functions gives one for each thing it has: new Scenario(…),
 * HttpResponse.json(…).
 */
export function readApi(entryFile, packageDir) {
  const program = ts.createProgram([entryFile], OPTIONS);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entryFile);
  const module = source && checker.getSymbolAtLocation(source);
  if (!module) throw new Error(`${relative(root, entryFile)} exports nothing`);

  const fileOf = (symbol) => {
    const file = symbol.declarations?.[0]?.getSourceFile().fileName;
    return file ? relative(packageDir, file).split(sep).join("/") : null;
  };
  const text = (type) => {
    const full = checker.typeToString(type, source, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
    return shorten(full);
  };
  const doc = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
  const isEveryElement = (symbol) => {
    const declarations = symbol.declarations ?? [];
    return declarations.length > 0 && declarations.every((d) => EVERY_ELEMENT.test(d.getSourceFile().fileName));
  };

  /** A prop's type without undefined, spelled out when it's a list of values. */
  function propType(symbol) {
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, source));
    const members = type.isUnion() ? type.types : [type];
    // tailwind-variants types an on-or-off variant as true | "true".
    if (members.every((t) => t.flags & ts.TypeFlags.BooleanLiteral || (t.isStringLiteral() && /^(true|false)$/.test(t.value)))) return { type: "boolean" };
    const values = members.filter((t) => t.isStringLiteral() || t.isNumberLiteral()).map((t) => t.value);
    if (values.length && values.length === members.length) return { type: listed(values), values };
    return { type: text(type) };
  }

  function propsOf(type) {
    const props = new Map();
    // A component with several signatures takes any of their props.
    for (const signature of type.getCallSignatures()) {
      const parameter = signature.getParameters()[0];
      if (!parameter) continue;
      const taken = checker.getTypeOfSymbolAtLocation(parameter, source);
      for (const variant of taken.isUnion() ? taken.types : [taken]) {
        // A prop can be a component's own and an element's too, like color: own in any part of the type is own.
        const sources = variant.isIntersection() ? variant.types : [variant];
        const isOwn = (name) => sources.some((t) => {
          const symbol = checker.getPropertyOfType(t, name);
          return symbol && !isEveryElement(symbol);
        });
        for (const symbol of checker.getPropertiesOfType(variant)) {
          if (symbol.name === "ref" || symbol.name === "key" || (isEveryElement(symbol) && !isOwn(symbol.name))) continue;
          const found = propType(symbol);
          const optional = Boolean(symbol.flags & ts.SymbolFlags.Optional);
          const description = doc(symbol);
          const kept = props.get(symbol.name);
          if (kept) {
            // Props that come in several shapes, like type "card" with one set and "account" with
            // another: every value counts, never is a shape that doesn't take it, and it's required
            // only when each shape says so.
            if (optional) delete kept.required;
            if (!kept.description && description) kept.description = description;
            if (found.type === "never" || found.type === kept.type) continue;
            if (kept.type === "never") Object.assign(kept, found);
            else if (kept.values && found.values) {
              kept.values = [...new Set([...kept.values, ...found.values])];
              kept.type = listed(kept.values);
            } else {
              delete kept.values;
              kept.type = `${kept.type} | ${found.type}`;
            }
            continue;
          }
          props.set(symbol.name, {
            name: symbol.name,
            ...found,
            ...(optional ? {} : { required: true }),
            ...(description ? { description } : {}),
          });
        }
      }
    }
    return [...props.values()];
  }

  const components = [];
  const functions = [];
  const addComponent = (name, type, file) => {
    if (type.getCallSignatures().length) components.push({ name, file, props: propsOf(type) });
    for (const part of checker.getPropertiesOfType(type)) {
      if (!COMPONENT.test(part.name) || isEveryElement(part)) continue;
      addComponent(`${name}.${part.name}`, checker.getTypeOfSymbolAtLocation(part, source), file);
    }
  };

  const signatures = (list) => shorten(list.map((s) => checker.signatureToString(s, source, ts.TypeFormatFlags.NoTruncation)).join("; "));
  const addFunction = (name, type, symbol) => {
    const calls = type.getCallSignatures();
    const description = doc(symbol);
    functions.push({ name, signature: calls.length ? signatures(calls) : `: ${text(type)}`, ...(description ? { description } : {}) });
  };
  const isPrivate = (symbol) => (symbol.declarations ?? []).some((d) => ts.getCombinedModifierFlags(d) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
  const addMembers = (name, type) => {
    for (const member of checker.getPropertiesOfType(type)) {
      if (member.name === "prototype" || isPrivate(member) || isEveryElement(member)) continue;
      addFunction(`${name}.${member.name}`, checker.getTypeOfSymbolAtLocation(member, source), member);
    }
  };

  for (const exported of checker.getExportsOfModule(module)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    if (!(symbol.flags & ts.SymbolFlags.Value)) continue;
    const type = checker.getTypeOfSymbolAtLocation(symbol, source);
    if (!COMPONENT.test(exported.name)) {
      addFunction(exported.name, type, symbol);
      continue;
    }
    const constructors = type.getConstructSignatures();
    if (constructors.length) {
      const description = doc(symbol);
      functions.push({ name: `new ${exported.name}`, signature: signatures(constructors), ...(description ? { description } : {}) });
      addMembers(exported.name, type);
      // What an instance has, under the class's name.
      addMembers(exported.name, constructors[0].getReturnType());
      continue;
    }
    const before = components.length;
    addComponent(exported.name, type, fileOf(symbol));
    // Not a component after all, like HttpResponse.
    if (components.length === before) addMembers(exported.name, type);
  }
  return { components, functions };
}
