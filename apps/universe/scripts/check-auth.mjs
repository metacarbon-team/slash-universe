#!/usr/bin/env node
// pnpm check:auth — fails when a page, layout, route handler, server action or
// MCP tool doesn't check the role first. The build runs it before next build.
//
// Each one must start with the check, as its first statement:
//
//   pages and layouts        await requireUser()  or  await requireRole("builder")
//   route handlers           the same, in every exported method (GET, POST, …)
//   server actions           the same, in every exported function of a "use server"
//                            file and in every inline "use server" function
//   MCP tools                await requireMcpRole(ctx, "reviewer"), in every
//                            registerTool / registerResource / registerPrompt callback
//
// imported from lib/auth.ts or lib/mcp/actor.ts, not a look-alike. A few files
// hold no data and are public or role-less on purpose; they're listed below,
// each with its reason, and may not import the data modules. The MCP route
// checks bearer tokens itself, so it must wrap its handler in withClerkMcpAuth.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = ["app", "components", "lib"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);

const AUTH_MODULE = "lib/auth";
const MCP_MODULE = "lib/mcp/actor";
const PAGE_CHECKS = new Set(["requireUser", "requireRole"]);
const MCP_CHECKS = new Set(["requireMcpRole"]);

/** Files that skip the role check, and why. They may not import data modules. */
const EXEMPT = {
  "app/layout.tsx": "the document and ClerkProvider only; each space's layout checks the role",
  "app/no-access/page.tsx": "where signed-in people without a role land; it shows no data",
  "app/.well-known/oauth-protected-resource/mcp/route.ts": "public OAuth metadata MCP clients read before they sign in",
  "app/.well-known/oauth-authorization-server/route.ts": "public OAuth metadata MCP clients read before they sign in",
  "app/published/[...path]/route.ts":
    "off Vercel only; frames send no cookie, so it checks each link's signature, made by a server action that checked the role",
  "app/brand-kit/files/[token]/[...path]/route.ts":
    "the showcase labs' files; their frames send no cookie, so it checks the link's signature, made by a page that checked the role",
};
const DATA_MODULES = ["db", "lib/canvases", "lib/people"];

/** Routes that verify bearer tokens themselves, with the call that must wrap them. */
const TOKEN_ROUTES = { "app/mcp/route.ts": "withClerkMcpAuth" };

const HTTP_METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
const MCP_REGISTER = new Set(["registerTool", "registerResource", "registerPrompt"]);

const failures = [];
const counts = { pages: 0, layouts: 0, routes: 0, actions: 0, tools: 0, exempt: 0 };

for (const file of SCAN.flatMap((dir) => walk(join(ROOT, dir)))) checkFile(file);

for (const [file, why] of Object.entries(EXEMPT)) {
  try {
    readFileSync(join(ROOT, file));
  } catch {
    failures.push(`${file}: listed as exempt (${why}) but doesn't exist; remove it from EXEMPT in scripts/check-auth.mjs`);
  }
}

if (failures.length) {
  console.error(`check:auth: ${failures.length} problem${failures.length === 1 ? "" : "s"}. Start each with await requireUser(), requireRole(min) or, in an MCP tool, requireMcpRole(ctx, min).\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(
  `check:auth: ${counts.pages} pages, ${counts.layouts} layouts, ${counts.routes} route handlers, ${counts.actions} server actions and ${counts.tools} MCP tools check the role first (${counts.exempt} exempt files)`,
);

// ---- Files -------------------------------------------------------------------------

function walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(path);
    return EXTENSIONS.has(extname(entry.name)) && !entry.name.endsWith(".d.ts") ? [path] : [];
  });
}

function checkFile(path) {
  const rel = relative(ROOT, path).split("\\").join("/");
  const source = ts.createSourceFile(rel, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, scriptKind(path));
  const name = rel.split("/").pop().replace(/\.[^.]+$/, "");
  const inApp = rel.startsWith("app/");
  const kind = inApp && (name === "page" || name === "layout" || name === "route") ? name : null;

  if (EXEMPT[rel]) {
    counts.exempt++;
    for (const spec of importSpecifiers(source)) {
      const target = resolveModule(rel, spec);
      if (target && DATA_MODULES.some((m) => target === m || target.startsWith(`${m}/`))) {
        failures.push(`${rel}: exempt from the role check, so it may not import ${spec}`);
      }
    }
  } else if (kind === "page" || kind === "layout") {
    checkPage(source, rel, kind);
  } else if (kind === "route") {
    checkRoute(source, rel);
  }

  if (!EXEMPT[rel]) checkServerActions(source, rel);
  checkMcpRegistrations(source, rel);
}

function scriptKind(path) {
  return { ".tsx": ts.ScriptKind.TSX, ".jsx": ts.ScriptKind.JSX, ".js": ts.ScriptKind.JS, ".mjs": ts.ScriptKind.JS }[extname(path)] ?? ts.ScriptKind.TS;
}

// ---- Pages, layouts and routes ---------------------------------------------------------

function checkPage(source, rel, kind) {
  if (hasDirective(source.statements, "use client")) {
    failures.push(`${rel}: a ${kind} must be a server component, so it can check the role on the server`);
    return;
  }
  const fn = defaultExport(source);
  if (!fn) {
    failures.push(`${rel}: no default export function to check`);
    return;
  }
  counts[kind === "page" ? "pages" : "layouts"]++;
  requireFirst(fn, source, rel, PAGE_CHECKS, AUTH_MODULE, `the ${kind}`);
}

function checkRoute(source, rel) {
  const exported = exportedFunctions(source).filter(([name]) => HTTP_METHODS.has(name));
  if (TOKEN_ROUTES[rel]) {
    const wrapper = TOKEN_ROUTES[rel];
    if (!findCalls(source, (call) => calleeName(call) === wrapper).length) {
      failures.push(`${rel}: verifies its own tokens, so its handler must be wrapped in ${wrapper}()`);
    }
    counts.routes += exported.length;
    return;
  }
  if (!exported.length) failures.push(`${rel}: no exported GET, POST, … functions found to check`);
  for (const [method, fn] of exported) {
    counts.routes++;
    if (!fn) failures.push(`${rel}: ${method} isn't a function declared in this file, so its role check can't be seen`);
    else requireFirst(fn, source, rel, PAGE_CHECKS, AUTH_MODULE, method);
  }
}

// ---- Server actions ---------------------------------------------------------------------

function checkServerActions(source, rel) {
  if (hasDirective(source.statements, "use server")) {
    for (const [name, fn] of exportedFunctions(source)) {
      counts.actions++;
      if (!fn) failures.push(`${rel}: the server action ${name} isn't a function declared in this file, so its role check can't be seen`);
      else requireFirst(fn, source, rel, PAGE_CHECKS, AUTH_MODULE, `the server action ${name}`);
    }
  }
  visit(source, (node) => {
    if (isFunction(node) && node.body && ts.isBlock(node.body) && hasDirective(node.body.statements, "use server")) {
      counts.actions++;
      requireFirst(node, source, rel, PAGE_CHECKS, AUTH_MODULE, `the inline server action ${functionName(node)}`);
    }
  });
}

// ---- MCP ------------------------------------------------------------------------------------

function checkMcpRegistrations(source, rel) {
  for (const call of findCalls(source, (c) => MCP_REGISTER.has(calleeName(c)))) {
    counts.tools++;
    const handler = call.arguments[call.arguments.length - 1];
    const label = call.arguments[0] && ts.isStringLiteral(call.arguments[0]) ? call.arguments[0].text : "(unnamed)";
    if (!handler || !isFunction(handler)) {
      failures.push(`${at(source, rel, call)}: the MCP ${calleeName(call).slice(8).toLowerCase()} ${label} needs an inline callback, so its role check can be seen`);
    } else {
      requireFirst(handler, source, rel, MCP_CHECKS, MCP_MODULE, `the MCP tool ${label}`);
    }
  }
}

// ---- The check ----------------------------------------------------------------------------

/** The function's first statement, after directives, must await one of `names`, imported from `module`. */
function requireFirst(fn, source, rel, names, module, what) {
  const where = at(source, rel, fn);
  if (!fn.body || !ts.isBlock(fn.body)) {
    failures.push(`${where}: ${what} must have a block body starting with the role check`);
    return;
  }
  const statements = fn.body.statements.filter((s) => !isDirective(s));
  const call = awaitedCall(statements[0]);
  const name = call && calleeName(call);
  if (!name || !names.has(name)) {
    failures.push(`${where}: ${what} must start with await ${[...names].join("() or await ")}()`);
    return;
  }
  if (!importsFrom(source, rel, name, module)) {
    failures.push(`${where}: ${what} calls ${name}, but not the one in ${module}.ts`);
  }
}

/** The call in `await call()`, `const x = await call()` or `return await call()`. */
function awaitedCall(statement) {
  if (!statement) return null;
  let expr = null;
  if (ts.isExpressionStatement(statement) || ts.isReturnStatement(statement)) expr = statement.expression;
  else if (ts.isVariableStatement(statement) && statement.declarationList.declarations.length === 1) expr = statement.declarationList.declarations[0].initializer;
  if (expr && ts.isAwaitExpression(expr) && ts.isCallExpression(expr.expression)) return expr.expression;
  return null;
}

function importsFrom(source, rel, name, module) {
  return source.statements.some((s) => {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier)) return false;
    if (resolveModule(rel, s.moduleSpecifier.text) !== module) return false;
    const bindings = s.importClause?.namedBindings;
    return !!bindings && ts.isNamedImports(bindings) && bindings.elements.some((e) => e.name.text === name && !e.propertyName);
  });
}

/** An import specifier as a path from the app root, without its extension; null for packages. */
function resolveModule(rel, spec) {
  let path;
  if (spec.startsWith("@/")) path = spec.slice(2);
  else if (spec.startsWith(".")) path = relative(ROOT, resolve(ROOT, dirname(rel), spec)).split("\\").join("/");
  else return null;
  return path.replace(/\.(tsx?|jsx?|mjs)$/, "").replace(/\/index$/, "");
}

function importSpecifiers(source) {
  return source.statements.filter((s) => ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier)).map((s) => s.moduleSpecifier.text);
}

// ---- AST helpers ------------------------------------------------------------------------------

function isFunction(node) {
  return ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node);
}

function isDirective(statement) {
  return ts.isExpressionStatement(statement) && ts.isStringLiteral(statement.expression);
}

function hasDirective(statements, text) {
  for (const s of statements) {
    if (!isDirective(s)) return false;
    if (s.expression.text === text) return true;
  }
  return false;
}

function hasModifier(node, kind) {
  return !!ts.getModifiers?.(node)?.some((m) => m.kind === kind);
}

/** Local functions by name: function declarations and consts set to a function. */
function localFunctions(source) {
  const map = new Map();
  for (const s of source.statements) {
    if (ts.isFunctionDeclaration(s) && s.name) map.set(s.name.text, s);
    if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) {
        if (ts.isIdentifier(d.name)) map.set(d.name.text, d.initializer && isFunction(d.initializer) ? d.initializer : null);
      }
    }
  }
  return map;
}

function defaultExport(source) {
  const locals = localFunctions(source);
  for (const s of source.statements) {
    if (ts.isFunctionDeclaration(s) && hasModifier(s, ts.SyntaxKind.ExportKeyword) && hasModifier(s, ts.SyntaxKind.DefaultKeyword)) return s;
    if (ts.isExportAssignment(s) && !s.isExportEquals) {
      if (isFunction(s.expression)) return s.expression;
      if (ts.isIdentifier(s.expression)) return locals.get(s.expression.text) ?? null;
    }
  }
  return null;
}

/** [exported name, function node or null] for every named export. */
function exportedFunctions(source) {
  const locals = localFunctions(source);
  const result = [];
  for (const s of source.statements) {
    if (ts.isFunctionDeclaration(s) && s.name && hasModifier(s, ts.SyntaxKind.ExportKeyword) && !hasModifier(s, ts.SyntaxKind.DefaultKeyword)) {
      result.push([s.name.text, s]);
    } else if (ts.isVariableStatement(s) && hasModifier(s, ts.SyntaxKind.ExportKeyword)) {
      for (const d of s.declarationList.declarations) {
        if (ts.isIdentifier(d.name)) result.push([d.name.text, d.initializer && isFunction(d.initializer) ? d.initializer : null]);
      }
    } else if (ts.isExportDeclaration(s) && !s.moduleSpecifier && s.exportClause && ts.isNamedExports(s.exportClause)) {
      for (const e of s.exportClause.elements) {
        if (e.isTypeOnly) continue;
        result.push([e.name.text, locals.get((e.propertyName ?? e.name).text) ?? null]);
      }
    } else if (ts.isExportDeclaration(s) && s.moduleSpecifier && s.exportClause && ts.isNamedExports(s.exportClause)) {
      // Re-exported from another file: the check can't see into it here.
      for (const e of s.exportClause.elements) if (!e.isTypeOnly) result.push([e.name.text, null]);
    }
  }
  return result;
}

function visit(node, fn) {
  fn(node);
  ts.forEachChild(node, (child) => visit(child, fn));
}

function findCalls(source, match) {
  const calls = [];
  visit(source, (node) => {
    if (ts.isCallExpression(node) && match(node)) calls.push(node);
  });
  return calls;
}

/** `name` for name() and obj.name(). */
function calleeName(call) {
  const callee = call.expression;
  if (ts.isIdentifier(callee)) return callee.text;
  if (ts.isPropertyAccessExpression(callee)) return callee.name.text;
  return null;
}

function functionName(node) {
  if (node.name && ts.isIdentifier(node.name)) return node.name.text;
  if (ts.isVariableDeclaration(node.parent) && ts.isIdentifier(node.parent.name)) return node.parent.name.text;
  return "(anonymous)";
}

function at(source, rel, node) {
  const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
  return `${rel}:${line + 1}`;
}
