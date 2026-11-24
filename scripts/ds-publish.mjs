// pnpm ds:publish
// Builds each design system's version folder, what prototypes and older versions in the design
// system space load:
//   runtime.js     every component, pattern and helper (src/runtime.ts) as one ES module. React and
//                  react-dom stay imports, for the page's import map to provide.
//   styles.css     the system's styles compiled by Tailwind, with its reset: tokens, themes, and every
//                  class the components and token utilities use. Fonts sit beside it in fonts/.
//   manifest.json  every DSDS file and token, resolved, with the system, version and release date
//   CHANGELOG.md
//
// Where the folder goes:
//   Vercel production build   private Blob, at systems/<system>/<version>/, once: only a released
//                             version (dated in CHANGELOG.md) that Blob doesn't have yet, never
//                             overwritten. Without a connected Blob store it warns and skips.
//   Vercel preview build      nowhere; previews don't publish.
//   anywhere else             .published/systems/<system>/<version>/ in the repo, every time,
//                             released or not, to look at what production would upload.
// The app's build runs it first, so every pnpm build does too.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildOutputs } from "./build-system.mjs";
import { parseChangelog, systemPackages } from "./lib/changelog.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const OUT = join(root, ".published");

const TYPES = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
const typeOf = (path) => TYPES[path.slice(path.lastIndexOf("."))] ?? "application/octet-stream";
const kb = (n) => `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;

const mode = process.env.VERCEL ? (process.env.VERCEL_ENV === "production" ? "blob" : "skip") : "local";
if (mode === "skip") {
  console.log(`ds:publish: a ${process.env.VERCEL_ENV ?? "non-production"} build doesn't publish.`);
  process.exit(0);
}

// ---- Building a version folder --------------------------------------------------------

/**
 * React stays outside the bundle, as imports the page's import map resolves. An `import` of it
 * stays one; a CommonJS dependency's `require("react")` (use-sync-external-store's shim, through
 * Base UI) can't reach an import map, so it gets a small ES module that imports React instead.
 */
const REACT = /^react(-dom)?(\/.*)?$/;
const reactFromImportMap = {
  name: "react-from-import-map",
  setup(build) {
    build.onResolve({ filter: REACT }, (args) =>
      args.kind === "require-call" ? { path: args.path, namespace: "import-map" } : { path: args.path, external: true },
    );
    build.onLoad({ filter: /.*/, namespace: "import-map" }, (args) => ({ contents: `export * from ${JSON.stringify(args.path)};`, loader: "js" }));
  },
};

/** runtime.js: src/runtime.ts and everything it imports, but React, in one ES module. */
async function runtimeJs(dir, pkg) {
  const esbuild = await import("esbuild");
  const result = await esbuild.build({
    plugins: [reactFromImportMap],
    entryPoints: [join(dir, "src", "runtime.ts")],
    bundle: true,
    write: false,
    format: "esm",
    platform: "browser",
    target: "es2022",
    jsx: "automatic",
    minify: true,
    define: { "process.env.NODE_ENV": '"production"' },
    banner: { js: `/* ${pkg.name} ${pkg.version}: imports react and react-dom from the page's import map. */` },
    logLevel: "silent",
  });
  // Components carry "use client" for Next; bundled, it means nothing, so that warning is noise.
  for (const w of result.warnings.filter((w) => !/"use client"/.test(w.text))) console.warn(`  runtime.js: ${w.text}`);
  return result.outputFiles[0].contents;
}

/**
 * styles.css: Tailwind with its reset, then the system's styles.css, which scans the system's src
 * for classes; every token utility is listed too, so all of them exist. Fonts are copied into
 * fonts/ and the CSS points at them there, so the folder stands on its own.
 */
async function stylesCss(dir, tokens) {
  const postcss = (await import("postcss")).default;
  const tailwind = (await import("@tailwindcss/postcss")).default;
  const from = join(dir, "src", "published.css"); // virtual; relative imports resolve from src/
  const utilities = [...new Set(tokens.flatMap((t) => [t.utility, ...(t.variants ?? [])]).filter(Boolean))].sort();
  const input = [
    `@import "tailwindcss" source(none);`,
    `@import "./styles.css";`,
    utilities.length ? `@source inline("${utilities.join(" ")}");` : "",
  ].join("\n");
  const result = await postcss([tailwind({ base: join(dir, "src"), optimize: { minify: true } })]).process(input, { from });

  const fonts = new Map(); // fonts/<name> -> bytes
  const css = result.css.replace(/url\((["']?)([^"')]+)\1\)/g, (match, _q, url) => {
    if (/^(data:|https?:|#)/.test(url)) return match;
    const path = resolve(dirname(from), url.split(/[?#]/)[0]);
    if (!existsSync(path)) throw new Error(`styles.css points at ${url}, which isn't a file`);
    const name = `fonts/${basename(path)}`;
    fonts.set(name, readFileSync(path));
    return `url(${name})`;
  });
  return { css, fonts };
}

/** Every file of a system's version folder, by path inside it. */
async function versionFolder({ system, dir }) {
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const changelog = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  const release = parseChangelog(changelog).releases.find((r) => r.version === pkg.version) ?? null;

  // The generated files the folder is built from must match the manifest and tokens, or it would
  // ship stale ones. (The changelog's JSON isn't one: the folder carries CHANGELOG.md itself.)
  const outputs = buildOutputs(dir, system);
  const stale = Object.entries(outputs).filter(
    ([file, content]) => !file.endsWith("changelog.generated.json") && (!existsSync(file) || readFileSync(file, "utf8") !== content),
  );
  if (stale.length) throw new Error(`${system}: ${stale.map(([f]) => relative(root, f)).join(", ")} out of date; run pnpm ds:build`);
  const files = JSON.parse(outputs[join(dir, "src", "manifest.generated.json")]).files;
  const tokens = JSON.parse(outputs[join(dir, "src", "tokens.generated.json")] ?? "[]");
  const systemEntry = files.flatMap((f) => f.doc.entries ?? []).find((e) => e.kind === "system");

  const { css, fonts } = await stylesCss(dir, tokens);
  const manifest = {
    system,
    package: pkg.name,
    name: systemEntry?.name ?? system,
    version: pkg.version,
    released: release?.date ?? null,
    files,
    tokens,
  };
  const folder = new Map([
    ["runtime.js", await runtimeJs(dir, pkg)],
    ["styles.css", css],
    ...fonts,
    ["CHANGELOG.md", changelog],
    // Last: a folder with its manifest is complete, so an upload cut short shows as one without it.
    ["manifest.json", JSON.stringify(manifest, null, 2) + "\n"],
  ]);
  return { version: pkg.version, release, folder };
}

const sizeOf = (body) => (typeof body === "string" ? Buffer.byteLength(body) : body.byteLength);

// ---- Where it goes --------------------------------------------------------------------

function writeLocal(system, version, release, folder) {
  const out = join(OUT, "systems", system, version);
  rmSync(out, { recursive: true, force: true });
  for (const [path, body] of folder) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), body);
  }
  const fonts = [...folder.keys()].filter((p) => p.startsWith("fonts/"));
  const listed = [...folder].filter(([p]) => !p.startsWith("fonts/")).map(([p, b]) => `${p} ${kb(sizeOf(b))}`);
  const fontSize = fonts.reduce((n, p) => n + sizeOf(folder.get(p)), 0);
  console.log(`${system}@${version}: ${relative(root, out)}/ · ${listed.join(" · ")} · ${fonts.length} fonts ${kb(fontSize)}`);
  console.log(
    release?.date
      ? `  released ${release.date}; a production build uploads it if Blob doesn't have it yet`
      : "  not released yet (no date in CHANGELOG.md), so a production build won't upload it",
  );
}

async function upload(system, version, folder, blob) {
  const prefix = `systems/${system}/${version}/`;
  const existing = new Map();
  let cursor;
  do {
    const page = await blob.list({ prefix, cursor });
    for (const b of page.blobs) existing.set(b.pathname, b);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  if (existing.has(`${prefix}manifest.json`)) {
    console.log(`${system}@${version}: already in Blob`);
    return;
  }
  let uploaded = 0;
  for (const [path, body] of folder) {
    const pathname = prefix + path;
    const kept = existing.get(pathname);
    if (kept) {
      // Left by an upload that stopped before manifest.json; reuse it only if it's the same file.
      if (kept.size !== sizeOf(body)) {
        throw new Error(`${pathname} is already in Blob from an unfinished upload, and differs. Delete ${prefix} in the Blob store, then redeploy.`);
      }
      continue;
    }
    await blob.put(pathname, body, {
      access: "private",
      allowOverwrite: false,
      addRandomSuffix: false,
      contentType: typeOf(path),
      cacheControlMaxAge: 365 * 24 * 60 * 60, // a version folder never changes
    });
    uploaded++;
  }
  console.log(`${system}@${version}: uploaded ${uploaded} file${uploaded === 1 ? "" : "s"} to ${prefix}`);
}

// ---- Run ------------------------------------------------------------------------------

const systems = systemPackages(root).filter(({ dir }) => existsSync(join(dir, "src", "runtime.ts")));
let blob = null;
if (mode === "blob") {
  const connected = process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID);
  if (!connected) {
    console.warn("ds:publish: no Blob store is connected to this project, so no version is published. Connect a private Blob store in Vercel (Storage), then redeploy.");
    process.exit(0);
  }
  blob = await import("@vercel/blob");
}

try {
  for (const s of systems) {
    const { version, release, folder } = await versionFolder(s);
    if (mode === "local") writeLocal(s.system, version, release, folder);
    else if (!release?.date) console.log(`${s.system}@${version}: not released yet (no date in CHANGELOG.md), so not published`);
    else await upload(s.system, version, folder, blob);
  }
} catch (error) {
  // In production this stops the deploy, so the live one stays and the next deploy tries again.
  console.error(`ds:publish: ${error.message}`);
  process.exit(1);
}
