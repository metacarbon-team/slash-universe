// The store off Vercel: frames' links point here when there's no Blob store, and this serves
// .published/ in the repo (lib/prototypes/blob.ts). It holds the version folders pnpm ds:publish
// writes (pnpm dev and pnpm build run it first): systems/<system>/<version>/…, kits/…, vendor/…; and
// the modules of drafts written on this machine: canvases/<canvas>/modules/<hash>.js. Drafts' sources
// are there too but never served. On Vercel, frames get signed Blob links instead and nothing
// reaches this.
//
// The files are systems' public styles and components, and prototypes built on mock data. Still,
// only signed-in people get them, the same way as from Blob: a frame has an opaque origin, so it
// sends no session cookie, and it reads with signed links that expire within the hour, made by a
// server action that checked the role (lib/prototypes/blob.ts). This checks the link, not a
// session, so the sign-in proxy lets /published through. Every response allows any origin.

import { readFile } from "node:fs/promises";
import type { NextRequest } from "next/server";
import { localFile, verifyLocalLink } from "@/lib/prototypes/blob";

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

/** Which paths are served: version folders, and drafts' modules only. */
function served(path: string[]) {
  if (["systems", "kits", "vendor"].includes(path[0])) return true;
  return path[0] === "canvases" && path.length === 4 && path[2] === "modules" && path[3].endsWith(".js");
}

export async function GET(req: NextRequest, ctx: RouteContext<"/published/[...path]">) {
  const { path } = await ctx.params;
  // Only plain names: no "..", no hidden files, nothing outside .published.
  if (process.env.VERCEL || !served(path) || !path.every((s) => SEGMENT.test(s))) return notFound();
  const pathname = path.join("/");
  const { searchParams } = req.nextUrl;
  if (!verifyLocalLink(pathname, searchParams.get("expires"), searchParams.get("signature"))) {
    return new Response("This link has expired or isn't signed by this server. Reload the page for a new one.", { status: 403, headers: CORS });
  }
  const file = localFile(pathname);
  const type = file && TYPES[file.slice(file.lastIndexOf("."))];
  if (!file || !type) return notFound();
  try {
    const body = await readFile(file);
    return new Response(body, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "no-cache" } });
  } catch {
    if (path[0] === "canvases") return notFound(`${path.join("/")} isn't on this machine. A draft's files stay where it was written: on a Vercel deployment, or on the computer that ran it.`);
    // A released version (no -dev.) comes from production: a canvas copied from there is pinned to it.
    if (!path[2]?.includes("-dev.")) return notFound(`${path.join("/")} is a released version, published by production. A local run has only this machine's dev versions, so canvases made on production don't play here.`);
    return notFound(`${path.join("/")} isn't published here. Run pnpm ds:publish.`);
  }
}
