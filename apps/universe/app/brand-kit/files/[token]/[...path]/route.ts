// The showcase labs' files (apps/universe/showcase), for the lab frames in the brand kit. A frame is
// sandboxed, so it sends no session cookie: this checks the signed link that the lab's page made
// after it checked the role (app/brand-kit/_kit/showcase.ts), not a session. Every path ends in a
// file type the sign-in proxy skips. Responses allow any origin, since the frame's is opaque, and a
// file opened on its own runs as a sandboxed document too.

import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { SHOWCASE_DIR, verifyShowcaseToken } from "@/app/brand-kit/_kit/showcase";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ttf": "font/ttf",
};

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Content-Security-Policy": "sandbox allow-scripts",
  "X-Content-Type-Options": "nosniff",
};

const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const notFound = () => new Response("Not found", { status: 404, headers: HEADERS });

export async function GET(req: Request, ctx: RouteContext<"/brand-kit/files/[token]/[...path]">) {
  const { token, path } = await ctx.params;
  if (!verifyShowcaseToken(token)) {
    return new Response("This link has run out or isn't signed here. Reload the page for a new one.", { status: 403, headers: HEADERS });
  }
  // Only plain names under frames/ and assets/: no "..", no hidden files.
  if (!["frames", "assets"].includes(path[0]) || !path.every((s) => SEGMENT.test(s))) return notFound();
  const type = TYPES[extname(path[path.length - 1])];
  const file = resolve(SHOWCASE_DIR, ...path);
  if (!type || !file.startsWith(SHOWCASE_DIR + sep)) return notFound();
  // Checked on every load, so a changed lab shows at once; an unchanged file is a 304.
  try {
    const { size, mtimeMs } = await stat(file);
    const headers = { ...HEADERS, "Content-Type": type, "Cache-Control": "private, no-cache", ETag: `W/"${size}-${Math.floor(mtimeMs)}"` };
    if (req.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers });
    return new Response(await readFile(file), { headers });
  } catch {
    return notFound();
  }
}
