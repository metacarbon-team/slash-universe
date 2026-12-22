// What this deployment's build published (pnpm ds:publish writes runtimes.generated.json): each
// system's, the kit's, React's and Phosphor's version folder, with the exports a prototype may
// import, the system's fonts and the Tailwind input for a prototype's own classes. A draft renders
// on these; a published version keeps the ones it was pinned to.

import "server-only";
import type { RuntimePins } from "@/db/schema";
import index from "./runtimes.generated.json";

type Folder = { version: string; released: string | null; path: string; files: string[] };
/** A component or one of its parts, like Table.Row, and the props its TypeScript takes. */
export type ComponentApi = { name: string; file: string | null; props: { name: string; type: string; required?: boolean; description?: string }[] };
export type FunctionApi = { name: string; signature: string; description?: string };
type Index = {
  built: "local" | "preview" | "production";
  systems: Record<string, Folder & { name: string; skill: string | null; exports: string[]; components: ComponentApi[]; functions: FunctionApi[]; fontFaces: string; tailwind: string }>;
  kits: Record<string, Folder & { exports: string[]; api: { components: ComponentApi[]; functions: FunctionApi[] }; guide: string }>;
  vendor: {
    react?: Folder & { exports: Record<string, string[]> };
    phosphor?: Folder & { icons: string[]; exports: string[] };
  };
};

const runtimes = index as unknown as Index;

/** Which React file answers each specifier, as ds:publish names them. */
export const REACT_FILES: Record<string, string> = {
  react: "react.js",
  "react/jsx-runtime": "jsx-runtime.js",
  "react-dom": "react-dom.js",
  "react-dom/client": "react-dom-client.js",
};

/** The package names a prototype imports. */
export const KIT_PACKAGE = "@slash-universe/prototype-kit";
export const ICONS_PACKAGE = "@phosphor-icons/react";
export const systemPackage = (system: string) => `@slash-universe/${system}`;

export function systemRuntime(system: string) {
  return runtimes.systems[system] ?? null;
}

export function kitRuntime() {
  return runtimes.kits.prototype ?? null;
}

export function reactRuntime() {
  return runtimes.vendor.react ?? null;
}

export function iconsRuntime() {
  return runtimes.vendor.phosphor ?? null;
}

/** Why prototypes can't render on this deployment, or null when everything they need is here. */
export function missingRuntime(system: string): string | null {
  const missing = [
    !systemRuntime(system) && `the ${system} system`,
    !kitRuntime() && "the prototype kit",
    !reactRuntime() && "React",
    !iconsRuntime() && "the icons",
  ].filter(Boolean);
  if (!missing.length) return null;
  return `This deployment hasn't published ${missing.join(", ")}${runtimes.built === "production" ? " (production publishes released versions only)" : ""}.`;
}

/** The runtimes a draft on `system` renders on now: the latest this deployment published. */
export function latestPins(system: string): RuntimePins | null {
  const sys = systemRuntime(system);
  const kit = kitRuntime();
  const react = reactRuntime();
  const icons = iconsRuntime();
  if (!sys || !kit || !react || !icons) return null;
  return {
    system: { version: sys.version, path: sys.path, fontFaces: sys.fontFaces },
    kit: { version: kit.version, path: kit.path },
    react: { version: react.version, path: react.path, files: REACT_FILES },
    phosphor: { version: icons.version, path: icons.path },
  };
}

/** Every name a package exports, for checking a draft's imports: null for one that isn't allowed. */
export function exportsOf(specifier: string, system: string): string[] | null {
  if (specifier in REACT_FILES) return reactRuntime()?.exports[specifier] ?? null;
  if (specifier === KIT_PACKAGE) return kitRuntime()?.exports ?? null;
  if (specifier === ICONS_PACKAGE) return iconsRuntime()?.exports ?? null;
  if (specifier === systemPackage(system)) return systemRuntime(system)?.exports ?? null;
  return null;
}

export function iconNames(): Set<string> {
  return new Set(iconsRuntime()?.icons ?? []);
}

export function builtFor() {
  return runtimes.built;
}
