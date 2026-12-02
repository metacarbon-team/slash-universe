// Published version folders, off Vercel: frames' links point here when there's no Blob store, and
// this serves .published/ as pnpm ds:publish writes it there (pnpm dev and pnpm build run it
// first): systems/<system>/<version>/…, kits/…, vendor/…. On Vercel, frames get signed Blob links
// instead and nothing reaches this.
//
// The files are systems' public styles and components, never data. Still, only signed-in people get
// them. Frames have an opaque origin, so every response allows any origin.

import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";

const PUBLISHED = resolve(process.cwd(), "..", "..", ".published");

const TYPES: Record<string, string> = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

const CORS = { "Access-Control-Allow-Origin": "*" };
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const notFound = (text = "Not found") => new Response(text, { status: 404, headers: CORS });

export async function GET(_req: NextRequest, ctx: RouteContext<"/published/[...path]">) {
  await requireUser();
  const { path } = await ctx.params;
  // Only plain names: no "..", no hidden files, nothing outside .published.
  if (process.env.VERCEL || !["systems", "kits", "vendor"].includes(path[0]) || !path.every((s) => SEGMENT.test(s))) return notFound();
  const file = resolve(PUBLISHED, ...path);
  if (!file.startsWith(join(PUBLISHED) + sep)) return notFound();
  const type = TYPES[file.slice(file.lastIndexOf("."))];
  if (!type) return notFound();
  try {
    const body = await readFile(file);
    return new Response(body, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "no-cache" } });
  } catch {
    return notFound(`${path.join("/")} isn't published here. Run pnpm ds:publish.`);
  }
}
