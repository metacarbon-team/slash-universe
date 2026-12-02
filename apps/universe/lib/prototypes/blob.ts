// Private Blob, for prototypes: drafts' sources and modules go in under their content hash, and
// frames get short-lived signed links to read them, never the store itself. The app reaches Blob
// with Vercel's OIDC token and the store's id (BLOB_STORE_ID); there is no read-write token.
//
// Off Vercel there is no store: links point at the app's /published route instead, which serves
// .published/ as pnpm ds:publish writes it, and drafts can't be written.

import "server-only";
import { createHash } from "node:crypto";
import { BlobNotFoundError, get, head, issueSignedToken, presignUrl, put, type IssuedSignedToken } from "@vercel/blob";

const onVercel = Boolean(process.env.VERCEL);

export function sha256(content: string | Uint8Array) {
  return createHash("sha256").update(content).digest("hex");
}

/** Where a canvas's files live in the store. */
export const canvasPaths = {
  source: (canvasId: string, hash: string, ext: string) => `canvases/${canvasId}/sources/${hash}.${ext}`,
  module: (canvasId: string, hash: string) => `canvases/${canvasId}/modules/${hash}.js`,
};

async function exists(pathname: string) {
  try {
    await head(pathname);
    return true;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false;
    throw error;
  }
}

/** Stores content under a path named for its hash. If it's already there, it's this content. */
export async function putImmutable(pathname: string, body: string, contentType: string) {
  if (!onVercel) throw new Error("Drafts can only be written on a Vercel deployment, where the Blob store is.");
  if (await exists(pathname)) return;
  try {
    await put(pathname, body, { access: "private", addRandomSuffix: false, allowOverwrite: false, contentType, cacheControlMaxAge: 365 * 24 * 60 * 60 });
  } catch (error) {
    // Another write of the same content got there first.
    if (await exists(pathname)) return;
    throw error;
  }
}

/** Reads a private blob's text, or null when it isn't there. */
export async function readText(pathname: string): Promise<string | null> {
  const result = await get(pathname, { access: "private" });
  if (!result || result.statusCode !== 200) return null;
  return new Response(result.stream).text();
}

// ---- Links for frames -------------------------------------------------------------------

let token: IssuedSignedToken | null = null;

async function signingToken() {
  // One token for a couple of hours per instance; links are signed from it locally.
  if (!token || token.validUntil - Date.now() < 65 * 60 * 1000) {
    token = await issueSignedToken({ pathname: "*", operations: ["get"], validUntil: Date.now() + 2 * 60 * 60 * 1000 });
  }
  return token;
}

/**
 * Signed links to read these paths, valid for 30 to 60 minutes. The expiry is rounded to the half
 * hour, so the same file gets the same link for a while and the browser's cache keeps working.
 */
export async function signedLinks(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths)];
  if (!onVercel) return Object.fromEntries(unique.map((p) => [p, `/published/${p}`]));
  const half = 30 * 60 * 1000;
  const validUntil = Math.ceil((Date.now() + half) / half) * half;
  const signing = await signingToken();
  const links = await Promise.all(
    unique.map(async (pathname) => {
      const { presignedUrl } = await presignUrl(signing, { operation: "get", pathname, access: "private", validUntil });
      return [pathname, presignedUrl] as const;
    }),
  );
  return Object.fromEntries(links);
}
