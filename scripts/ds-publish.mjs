// pnpm ds:publish
// Builds the version folders prototypes load, each one immutable once published:
//   systems/<system>/<version>/   a design system
//     runtime.js     every component and helper (src/runtime.ts) as one ES module. React and
//                    react-dom stay imports, for the page's import map to provide.
//     styles.css     the system's styles compiled by Tailwind, with its reset: tokens, themes, and every
//                    class the components and token utilities use. Fonts sit beside it in fonts/.
//     manifest.json  every DSDS file and token, resolved, with the system, version and release date
//     CHANGELOG.md
//   kits/prototype/<version>/     the prototype kit (packages/prototype-kit): kit.js, manifest.json,
//                                 CHANGELOG.md
//   vendor/react/<version>/       React and React DOM as ES modules: react.js, jsx-runtime.js,
//                                 react-dom.js, react-dom-client.js
//   vendor/phosphor/<version>/    Phosphor's icons, one small module each in icons/, on base.js
//
// Where they go:
//   Vercel production build   private Blob, once: only released versions (dated in CHANGELOG.md;
//                             vendored packages at their npm version), never overwritten. Without a
//                             connected Blob store it warns and skips.
//   Vercel preview build      the preview Blob store, as content-hashed dev versions like
//                             0.1.0-dev.3f9c2a1b: every system, the kit and the vendored packages,
//                             released or not. The same content keeps its version, so an unchanged
//                             folder uploads once.
//   anywhere else             .published/ in the repo, as the same dev versions, to look at.
//
// Then it writes apps/universe/lib/prototypes/runtimes.generated.json, which the app reads: each
// folder's version and path, the exports prototypes may import, each component's props and the kit's
// signatures from their TypeScript, the system's fonts and the Tailwind input that styles a
// prototype's own classes. The app's build runs this first, so every pnpm build does too.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildOutputs } from "./build-system.mjs";
import { parseChangelog, systemPackages } from "./lib/changelog.mjs";
import { readApi } from "./lib/props.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(root, ".published");
const INDEX = join(root, "apps", "universe", "lib", "prototypes", "runtimes.generated.json");
// React, React DOM and Phosphor resolve as the app has them.
const appRequire = createRequire(join(root, "apps", "universe", "package.json"));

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
const sizeOf = (body) => (typeof body === "string" ? Buffer.byteLength(body) : body.byteLength);

const mode = !process.env.VERCEL || process.env.VERCEL_ENV === "development" ? "local" : process.env.VERCEL_ENV === "production" ? "production" : "preview";

// ---- Building ---------------------------------------------------------------------------

const REACT_SPECIFIERS = ["react", "react/jsx-runtime", "react-dom", "react-dom/client"];

/**
 * React stays outside every bundle, as imports the page's import map resolves. An `import` of it
 * stays one; a CommonJS `require("react")` (use-sync-external-store's shim through Base UI, or
 * React DOM inside its client) can't reach an import map, so it gets a small ES module that
 * imports React instead.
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

async function bundle(options) {
  const esbuild = await import("esbuild");
  const result = await esbuild.build({
    bundle: true,
    write: false,
    format: "esm",
    platform: "browser",
    target: "es2022",
    jsx: "automatic",
    minify: true,
    metafile: true,
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
    ...options,
  });
  // Components carry "use client" for Next; bundled, it means nothing, so that warning is noise.
  for (const w of result.warnings.filter((w) => !/"use client"/.test(w.text))) console.warn(`  ${options.outfile ?? "bundle"}: ${w.text}`);
  return result;
}

/** One output file and the names it exports. */
async function moduleFile(options) {
  const result = await bundle({ outfile: options.outfile ?? "out.js", ...options });
  const [output] = result.outputFiles;
  const meta = Object.values(result.metafile.outputs)[0];
  return { contents: output.contents, exports: meta.exports ?? [] };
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

/**
 * The Tailwind input that styles a prototype's own classes (flex, gap-4, hover:…) against this
 * system: its theme as a reference (the variables are already in styles.css), its utilities and its
 * variants, and nothing that would print CSS by itself.
 */
async function prototypeTailwindInput(dir) {
  const postcss = (await import("postcss")).default;
  const keep = [];
  for (const file of ["theme.css", "styles.css"]) {
    const path = join(dir, "src", file);
    if (!existsSync(path)) continue;
    const ast = postcss.parse(readFileSync(path, "utf8"), { from: path });
    for (const node of ast.nodes) {
      if (node.type !== "atrule") continue;
      if (node.name === "theme") {
        node.params = node.params.replace(/\bstatic\b/, "").trim();
        node.params = node.params ? `${node.params} reference` : "reference";
        keep.push(node.toString());
      } else if (node.name === "utility" || node.name === "custom-variant") {
        keep.push(node.nodes ? node.toString() : `${node.toString()};`);
      }
    }
  }
  return ["@layer utilities {\n  @tailwind utilities;\n}", ...keep].join("\n");
}

/** A system's folder: runtime.js, styles.css and fonts, CHANGELOG.md, then manifest.json. */
async function systemFolder({ system, dir }) {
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

  const runtime = await moduleFile({
    plugins: [reactFromImportMap],
    entryPoints: [join(dir, "src", "runtime.ts")],
    outfile: "runtime.js",
    banner: { js: `/* ${pkg.name} ${pkg.version}: imports react and react-dom from the page's import map. */` },
  });
  const { css, fonts } = await stylesCss(dir, tokens);
  const api = readApi(join(dir, "src", "runtime.ts"), dir);
  return {
    kind: "systems",
    name: system,
    version: pkg.version,
    released: release?.date ?? null,
    folder: new Map([["runtime.js", runtime.contents], ["styles.css", css], ...fonts, ["CHANGELOG.md", changelog]]),
    manifest: (version) => ({ system, package: pkg.name, name: systemEntry?.name ?? system, version, released: release?.date ?? null, files, tokens }),
    index: async () => ({
      name: systemEntry?.name ?? system,
      // How to build with it, for Claude over MCP: the system's skill in .agents/skills.
      skill: existsSync(join(root, ".agents", "skills", system, "SKILL.md")) ? readFileSync(join(root, ".agents", "skills", system, "SKILL.md"), "utf8") : null,
      exports: runtime.exports,
      // Every component and part with its props, for ds_get_entry.
      components: api.components.map((c) => ({ ...c, props: c.props.map(({ values: _, ...p }) => p) })),
      // Its hooks and helpers, like useToast; not the components' own class builders.
      functions: api.functions.filter((f) => !f.name.endsWith("Styles")),
      // The @font-face rules, with their fonts/ links, so a frame can point them at signed links.
      fontFaces: (css.match(/@font-face\s*{[^}]*}/g) ?? []).join("\n"),
      tailwind: await prototypeTailwindInput(dir),
    }),
  };
}

/** The prototype kit: kit.js, on React from the import map. */
async function kitFolder() {
  const dir = join(root, "packages", "prototype-kit");
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const changelog = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
  const release = parseChangelog(changelog).releases.find((r) => r.version === pkg.version) ?? null;
  const kit = await moduleFile({
    plugins: [reactFromImportMap],
    entryPoints: [join(dir, "src", "index.ts")],
    outfile: "kit.js",
    banner: { js: `/* ${pkg.name} ${pkg.version}: imports react and react-dom from the page's import map. */` },
  });
  return {
    kind: "kits",
    name: "prototype",
    version: pkg.version,
    released: release?.date ?? null,
    folder: new Map([["kit.js", kit.contents], ["CHANGELOG.md", changelog]]),
    manifest: (version) => ({ kit: "prototype", package: pkg.name, version, released: release?.date ?? null, exports: kit.exports }),
    index: async () => ({ exports: kit.exports, api: readApi(join(dir, "src", "index.ts"), dir), guide: readFileSync(join(dir, "GUIDE.md"), "utf8") }),
  };
}

/**
 * React and React DOM, production builds, as ES modules. They're CommonJS, so each gets a small
 * entry that names every export; React DOM imports React through the import map, so a page has
 * one copy of React.
 */
async function reactFolder() {
  const version = JSON.parse(readFileSync(appRequire.resolve("react/package.json"), "utf8")).version;
  const domVersion = JSON.parse(readFileSync(appRequire.resolve("react-dom/package.json"), "utf8")).version;
  if (version !== domVersion) throw new Error(`react ${version} and react-dom ${domVersion} differ`);
  const files = { react: "react.js", "react/jsx-runtime": "jsx-runtime.js", "react-dom": "react-dom.js", "react-dom/client": "react-dom-client.js" };
  const folder = new Map();
  const exports = {};
  for (const [specifier, file] of Object.entries(files)) {
    const path = appRequire.resolve(specifier);
    const names = Object.keys(appRequire(specifier)).filter((n) => /^[A-Za-z_$][\w$]*$/.test(n) && n !== "default");
    const entry = `import mod from ${JSON.stringify(path)};\nexport default mod;\nexport const { ${names.join(", ")} } = mod;\n`;
    const built = await moduleFile({
      // Only other React packages go through the import map; the entry's own files are bundled.
      plugins: [
        {
          name: "other-react-packages",
          setup(build) {
            build.onResolve({ filter: REACT }, (args) => {
              if (args.path === specifier) return { path, namespace: "file" };
              return args.kind === "require-call" ? { path: args.path, namespace: "import-map" } : { path: args.path, external: true };
            });
            build.onLoad({ filter: /.*/, namespace: "import-map" }, (args) => ({ contents: `export * from ${JSON.stringify(args.path)};`, loader: "js" }));
          },
        },
      ],
      stdin: { contents: entry, resolveDir: dirname(path), sourcefile: `${file}.entry.js`, loader: "js" },
      outfile: file,
      banner: { js: `/* ${specifier} ${version}, production, as an ES module. */` },
    });
    folder.set(file, built.contents);
    exports[specifier] = names;
  }
  return {
    kind: "vendor",
    name: "react",
    version,
    released: version, // an npm version is a release
    folder,
    manifest: (v) => ({ vendor: "react", version: v, files, exports }),
    index: async () => ({ files, exports }),
  };
}

/**
 * Phosphor's icons, one module per icon in icons/ (Check.js exports Check and CheckIcon), all on
 * one base.js with the IconBase and IconContext they share. A prototype's import map lists only
 * the icons it uses. Phosphor's own index is 1,500 modules, too many for a frame.
 */
async function phosphorFolder() {
  const pkgPath = appRequire.resolve("@phosphor-icons/react/package.json");
  const pkgDir = dirname(pkgPath);
  const version = JSON.parse(readFileSync(pkgPath, "utf8")).version;
  const csr = join(pkgDir, "dist", "csr");
  const names = readdirSync(csr)
    .filter((f) => f.endsWith(".es.js"))
    .map((f) => f.slice(0, -".es.js".length))
    .sort();
  const BASE = "@phosphor-icons/react/lib/IconBase";

  const base = await moduleFile({
    plugins: [reactFromImportMap],
    stdin: {
      contents: `export { default } from "./dist/lib/IconBase.es.js";\nexport { IconContext } from "./dist/lib/context.es.js";\n`,
      resolveDir: pkgDir,
      sourcefile: "base.entry.js",
      loader: "js",
    },
    outfile: "base.js",
  });

  const result = await bundle({
    plugins: [
      reactFromImportMap,
      {
        name: "shared-icon-base",
        setup(build) {
          build.onResolve({ filter: /\/lib\/IconBase\.es\.js$/ }, () => ({ path: BASE, external: true }));
        },
      },
    ],
    entryPoints: Object.fromEntries(names.map((n) => [`icons/${n}`, join(csr, `${n}.es.js`)])),
    outdir: "out",
  });
  const folder = new Map([["base.js", base.contents]]);
  for (const file of result.outputFiles) folder.set(relative(join(process.cwd(), "out"), file.path).split("\\").join("/"), file.contents);
  if (folder.size !== names.length + 1) throw new Error(`phosphor: built ${folder.size - 1} icon modules for ${names.length} icons`);
  // Each icon module exports Name and NameIcon.
  const exported = names.flatMap((n) => [n, `${n}Icon`]);
  return {
    kind: "vendor",
    name: "phosphor",
    version,
    released: version,
    folder,
    manifest: (v) => ({ vendor: "phosphor", version: v, icons: names.length }),
    index: async () => ({ icons: names, exports: [...exported, "IconContext"] }),
  };
}

// ---- Versions ------------------------------------------------------------------------------

/** A folder's content hash, the same for the same files: what names a dev version. */
function contentHash(folder) {
  const hash = createHash("sha256");
  for (const path of [...folder.keys()].sort()) {
    hash.update(path).update("\0");
    hash.update(folder.get(path)).update("\0");
  }
  return hash.digest("hex").slice(0, 10);
}

/** The version a folder is published as here, or null when this build doesn't publish it. */
function versionFor(target) {
  if (mode === "production") return target.released ? target.version : null;
  return `${target.version.split("-")[0]}-dev.${contentHash(target.folder)}`;
}

// ---- Where it goes --------------------------------------------------------------------------

function writeLocal(prefix, folder) {
  const out = join(OUT, prefix);
  rmSync(out, { recursive: true, force: true });
  for (const [path, body] of folder) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), body);
  }
}

async function upload(prefix, folder, blob) {
  const existing = new Map();
  let cursor;
  do {
    const page = await blob.list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) existing.set(b.pathname, b);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  if (existing.has(`${prefix}manifest.json`)) return "already in Blob";
  const entries = [...folder].filter(([path]) => path !== "manifest.json");
  let uploaded = 0;
  // A few at a time: Phosphor alone is 1,500 files.
  const queue = entries.slice();
  async function worker() {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [path, body] = next;
      const pathname = prefix + path;
      const kept = existing.get(pathname);
      if (kept) {
        // Left by an upload that stopped before manifest.json; reuse it only if it's the same file.
        if (kept.size !== sizeOf(body)) throw new Error(`${pathname} is already in Blob from an unfinished upload, and differs. Delete ${prefix} in the Blob store, then redeploy.`);
        continue;
      }
      await put(blob, pathname, body, path);
      uploaded++;
    }
  }
  await Promise.all(Array.from({ length: 16 }, worker));
  // Last: a folder with its manifest is complete, so an upload cut short shows as one without it.
  await put(blob, `${prefix}manifest.json`, folder.get("manifest.json"), "manifest.json");
  return `uploaded ${uploaded + 1} file${uploaded ? "s" : ""}`;
}

function put(blob, pathname, body, path) {
  return blob.put(pathname, body, {
    access: "private",
    allowOverwrite: false,
    addRandomSuffix: false,
    contentType: typeOf(path),
    cacheControlMaxAge: 365 * 24 * 60 * 60, // a version folder never changes
  });
}

// ---- Run ------------------------------------------------------------------------------------

async function main() {
  let blob = null;
  if (mode !== "local") {
    const connected = process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID);
    if (connected) blob = await import("@vercel/blob");
    else console.warn(`ds:publish: no Blob store is connected to this ${mode} build, so nothing is uploaded and prototypes won't load. Connect a private Blob store in Vercel (Storage), then redeploy.`);
  }

  const builders = [
    ...systemPackages(root)
      .filter(({ dir }) => existsSync(join(dir, "src", "runtime.ts")))
      .map((s) => () => systemFolder(s)),
    kitFolder,
    reactFolder,
    phosphorFolder,
  ];

  const index = { built: mode, systems: {}, kits: {}, vendor: {} };
  for (const build of builders) {
    const target = await build();
    const label = `${target.kind === "systems" ? "" : `${target.kind}/`}${target.name}@${target.version}`;
    const version = versionFor(target);
    if (!version) {
      console.log(`${label}: not released yet (no date in its CHANGELOG.md), so a production build doesn't publish it`);
      continue;
    }
    target.folder.set("manifest.json", JSON.stringify(target.manifest(version), null, 2) + "\n");
    const prefix = `${target.kind}/${target.name}/${version}/`;
    const files = [...target.folder.keys()];
    const total = [...target.folder.values()].reduce((n, b) => n + sizeOf(b), 0);

    let where;
    if (mode === "local") {
      writeLocal(prefix, target.folder);
      where = `.published/${prefix}`;
    } else if (blob) {
      where = `${prefix} in Blob: ${await upload(prefix, target.folder, blob)}`;
    } else {
      where = `${prefix} (not uploaded: no Blob store)`;
    }
    console.log(`${target.kind}/${target.name}@${version}: ${files.length} files, ${kb(total)} · ${where}`);

    index[target.kind][target.name] = {
      version,
      released: target.released,
      path: prefix,
      // Files a frame may get links for. Phosphor's icons are listed by name instead.
      files: target.name === "phosphor" ? ["base.js"] : files.filter((f) => f !== "manifest.json"),
      ...(await target.index()),
    };
  }

  mkdirSync(dirname(INDEX), { recursive: true });
  writeFileSync(INDEX, JSON.stringify(index) + "\n");
  console.log(`ds:publish: ${relative(root, INDEX)} lists what this ${mode} build publishes`);
}

main().catch((error) => {
  // In production or a preview this stops the deploy, so the live one stays and the next deploy
  // tries again.
  console.error(`ds:publish: ${error.stack ?? error.message}`);
  process.exit(1);
});
