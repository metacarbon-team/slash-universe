// Slash app design system, as the workspace imports it: the runtime (every component, pattern and
// helper, in runtime.ts) plus its data, the tokens, entries and changelog (data.ts). A published
// version keeps these apart: runtime.js is the runtime only, and manifest.json holds the entries
// and tokens. The design system space imports the data alone, from "@slash-universe/slash-app/data".

export * from "./runtime";
export * from "./data";
