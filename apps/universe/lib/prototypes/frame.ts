// What a prototype's frame loads, as short-lived signed links: React, the system's runtime and
// styles, the kit, the icons the draft uses, and each of the draft's modules. The frame's import
// map and its content security policy are made from these links and nothing else.
//
// Links are made when a frame mounts or plays, by a server action that checks the role. They're
// never in the page's own data, which refreshes every few seconds: new links would reload frames.

import "server-only";
import type { CanvasVersion, FileImports, RuntimePins } from "@/db/schema";
import { listDraftFiles, revisionOf } from "../drafts";
import { canvasPaths, signedLinks } from "./blob";
import { stem } from "./compile";
import { ICONS_PACKAGE, iconNames as phosphorIconNames, KIT_PACKAGE, latestPins, missingRuntime, REACT_FILES, systemPackage, systemRuntime } from "./runtimes";

export type FrameSource = {
  /** Specifier to signed link: what the frame's import map holds. */
  imports: Record<string, string>;
  stylesheet: string;
  /** The system's @font-face rules, pointing at signed links. */
  fontFaces: string;
  /** Every font link, for the policy. */
  fonts: string[];
  /** The prototype's own classes, from its Tailwind pass. */
  css: string;
  /** The draft's files, for the kit to load. */
  files: string[];
  /** Which files and runtimes this is; frames reload when it changes. */
  revision: string;
};

type Files = { path: string; moduleHash: string; imports: FileImports }[];

/** Everything a frame for this version needs, or why it can't render. */
export async function frameSource(canvasId: string, version: CanvasVersion): Promise<FrameSource | { problem: string }> {
  const pins: RuntimePins | null = version.status === "draft" ? latestPins(version.system) : version.runtime;
  if (!pins) return { problem: missingRuntime(version.system) ?? "This version has no runtime pinned." };

  const files: Files =
    version.status === "draft"
      ? (await listDraftFiles(version.id)).map((f) => ({ path: f.path, moduleHash: f.moduleHash, imports: f.imports }))
      : Object.entries(version.files).map(([path, f]) => ({ path, moduleHash: f.module, imports: f.imports }));

  const icons = [...new Set(files.flatMap((f) => f.imports.icons))].sort();
  const fontFiles = [...new Set([...pins.system.fontFaces.matchAll(/url\((fonts\/[^)]+)\)/g)].map((m) => m[1]))];
  const paths = {
    react: Object.fromEntries(Object.entries(pins.react.files).map(([spec, file]) => [spec, pins.react.path + file])),
    runtime: `${pins.system.path}runtime.js`,
    styles: `${pins.system.path}styles.css`,
    kit: `${pins.kit.path}kit.js`,
    iconBase: `${pins.phosphor.path}base.js`,
    icons: Object.fromEntries(icons.map((name) => [name, `${pins.phosphor.path}icons/${name}.js`])),
    fonts: Object.fromEntries(fontFiles.map((file) => [file, pins.system.path + file])),
    modules: Object.fromEntries(files.map((f) => [f.path, canvasPaths.module(canvasId, f.moduleHash)])),
  };
  const links = await signedLinks([
    ...Object.values(paths.react),
    paths.runtime,
    paths.styles,
    paths.kit,
    paths.iconBase,
    ...Object.values(paths.icons),
    ...Object.values(paths.fonts),
    ...Object.values(paths.modules),
  ]);

  const imports: Record<string, string> = {};
  for (const [spec, path] of Object.entries(paths.react)) imports[spec] = links[path];
  imports[systemPackage(version.system)] = links[paths.runtime];
  imports[KIT_PACKAGE] = links[paths.kit];
  imports[`${ICONS_PACKAGE}/lib/IconBase`] = links[paths.iconBase];
  for (const [name, path] of Object.entries(paths.icons)) imports[`${ICONS_PACKAGE}/icons/${name}`] = links[path];
  for (const [file, path] of Object.entries(paths.modules)) {
    // A file answers to its path, its path without the extension, and its folder if it's an index.
    const link = links[path];
    imports[`@draft/${file}`] = link;
    imports[`@draft/${stem(file)}`] = link;
    if (stem(file).endsWith("/index")) imports[`@draft/${stem(file).slice(0, -"/index".length)}`] = link;
  }

  return {
    imports,
    stylesheet: links[paths.styles],
    fontFaces: pins.system.fontFaces.replace(/url\((fonts\/[^)]+)\)/g, (_m, file: string) => `url(${JSON.stringify(links[paths.fonts[file]])})`),
    fonts: Object.values(paths.fonts).map((p) => links[p]),
    css: version.prototypeCss,
    files: files.map((f) => f.path),
    revision: revisionOf(files, pins),
  };
}

/** A system's runtime alone, for the design system space's examples: React, runtime.js, styles and icons by name. */
export async function systemFrameSource(system: string, iconNames: string[]) {
  const runtime = systemRuntime(system);
  const pins = latestPins(system);
  if (!runtime || !pins) return { problem: missingRuntime(system) ?? `${system} isn't published here.` };
  const fontFiles = [...new Set([...pins.system.fontFaces.matchAll(/url\((fonts\/[^)]+)\)/g)].map((m) => m[1]))];
  // Phosphor's icons only: the system's own, like SlashLogo, come with its runtime.
  const phosphor = phosphorIconNames();
  const icons = [...new Set(iconNames)].filter((n) => /^[A-Z][A-Za-z0-9]*$/.test(n) && phosphor.has(n)).slice(0, 200);
  const react = Object.fromEntries(Object.entries(REACT_FILES).map(([spec, file]) => [spec, pins.react.path + file]));
  const links = await signedLinks([
    ...Object.values(react),
    `${pins.system.path}runtime.js`,
    `${pins.system.path}styles.css`,
    `${pins.phosphor.path}base.js`,
    ...icons.map((n) => `${pins.phosphor.path}icons/${n}.js`),
    ...fontFiles.map((f) => pins.system.path + f),
  ]);
  const imports: Record<string, string> = {};
  for (const [spec, path] of Object.entries(react)) imports[spec] = links[path];
  imports.system = links[`${pins.system.path}runtime.js`];
  imports[`${ICONS_PACKAGE}/lib/IconBase`] = links[`${pins.phosphor.path}base.js`];
  for (const n of icons) imports[`${ICONS_PACKAGE}/icons/${n}`] = links[`${pins.phosphor.path}icons/${n}.js`];
  return {
    version: runtime.version,
    imports,
    stylesheet: links[`${pins.system.path}styles.css`],
    fontFaces: pins.system.fontFaces.replace(/url\((fonts\/[^)]+)\)/g, (_m, file: string) => `url(${JSON.stringify(links[pins.system.path + file])})`),
    fonts: fontFiles.map((f) => links[pins.system.path + f]),
  };
}
