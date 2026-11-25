// A published version folder, for the frames that show a system's components: runtime.js,
// styles.css and its fonts, read from .published/ in the repo, where pnpm ds:publish writes them
// outside Vercel (pnpm dev and pnpm build run it first).
//
// A stand-in for slice 3, where frames get these files through short-lived Blob links instead. It
// works wherever .published/ exists: locally, not on a Vercel deploy. Frames are sandboxed with an
// opaque origin, so every response allows any origin; the files are a system's public styles and
// components, never data. Still, only signed-in people get them: the frames that load them keep
// the page's origin, so the session cookie goes along.

import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";

const PUBLISHED = resolve(process.cwd(), "..", "..", ".published", "systems");

const TYPES: Record<string, string> = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

const CORS = { "Access-Control-Allow-Origin": "*" };
const SEGMENT = /^[a-z0-9][a-z0-9.-]*$/;

export async function GET(_req: NextRequest, ctx: RouteContext<"/published/[system]/[version]/[...path]">) {
  await requireUser();
  const { system, version, path } = await ctx.params;
  // Only plain names: no "..", no hidden files, nothing outside the version folder.
  if (![system, version, ...path].every((s) => SEGMENT.test(s))) return new Response("Not found", { status: 404, headers: CORS });
  const folder = join(PUBLISHED, system, version);
  const file = resolve(folder, ...path);
  if (!file.startsWith(folder + sep)) return new Response("Not found", { status: 404, headers: CORS });
  const type = TYPES[file.slice(file.lastIndexOf("."))];
  if (!type) return new Response("Not found", { status: 404, headers: CORS });
  try {
    const body = await readFile(file);
    return new Response(body, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "no-cache" } });
  } catch {
    return new Response(`${system}@${version} isn't published here. Run pnpm ds:publish.`, { status: 404, headers: CORS });
  }
}
