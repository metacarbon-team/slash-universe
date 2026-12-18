// Private Blob, for prototypes: drafts' sources and modules go in under their content hash, and
// frames get short-lived signed links to read them, never the store itself. The app reaches Blob
// with Vercel's OIDC token and the store's id (BLOB_STORE_ID); there is no read-write token.
//
// Off Vercel there is no store, so .published/ in the repo stands in for it: drafts go in under the
// same paths as in Blob, next to the version folders pnpm ds:publish writes, and links point at the
// app's /published route, which serves that folder. A draft written on one side can't be read on
// the other: a local run and a deployment each have only their own files.
//
// A preview's database is a copy of production's, so it holds canvases made on production, pinned
// to released versions, whose files are in production's store. Previews read those from there:
// production's store is connected to Preview under the PRODUCTION_BLOB prefix, and a preview only
// ever reads from it. Anything a preview writes goes to its own store.

import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { BlobNotFoundError, get, head, issueSignedToken, presignUrl, put, type IssuedSignedToken } from "@vercel/blob";

const onVercel = Boolean(process.env.VERCEL);

/** Production's store, on a preview that can read it: where files made on production are. */
const productionStore =
  process.env.VERCEL_ENV === "preview" && process.env.PRODUCTION_BLOB_STORE_ID && process.env.PRODUCTION_BLOB_STORE_ID !== process.env.BLOB_STORE_ID
    ? process.env.PRODUCTION_BLOB_STORE_ID
    : null;

/** The store off Vercel: .published/ at the repo root (the app runs from apps/universe). */
export const LOCAL_STORE = resolve(process.cwd(), "..", "..", ".published");

/** A store path as a file in LOCAL_STORE, or null if it would land outside it. */
export function localFile(pathname: string) {
  const file = resolve(LOCAL_STORE, pathname);
  return file.startsWith(join(LOCAL_STORE) + sep) ? file : null;
}

function localFileOrThrow(pathname: string) {
  const file = localFile(pathname);
  if (!file) throw new Error(`${pathname} isn't a path in the store.`);
  return file;
}

const errorCode = (error: unknown) => (error as NodeJS.ErrnoException | null)?.code;

export function sha256(content: string | Uint8Array) {
  return createHash("sha256").update(content).digest("hex");
}

/** Where a canvas's files live in the store. */
export const canvasPaths = {
  source: (canvasId: string, hash: string, ext: string) => `canvases/${canvasId}/sources/${hash}.${ext}`,
  module: (canvasId: string, hash: string) => `canvases/${canvasId}/modules/${hash}.js`,
};

async function exists(pathname: string, storeId?: string) {
  try {
    await head(pathname, storeId ? { storeId } : undefined);
    return true;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false;
    throw error;
  }
}

/** Stores content under a path named for its hash. If it's already there, it's this content. */
export async function putImmutable(pathname: string, body: string, contentType: string) {
  if (!onVercel) {
    const file = localFileOrThrow(pathname);
    await mkdir(dirname(file), { recursive: true });
    try {
      await writeFile(file, body, { flag: "wx" });
    } catch (error) {
      if (errorCode(error) !== "EEXIST") throw error;
    }
    return;
  }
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
  if (!onVercel) {
    try {
      return await readFile(localFileOrThrow(pathname), "utf8");
    } catch (error) {
      if (errorCode(error) === "ENOENT") return null;
      throw error;
    }
  }
  const result = (await get(pathname, { access: "private" })) ?? (productionStore ? await get(pathname, { access: "private", storeId: productionStore }).catch((error) => {
          console.warn(`Couldn't read ${pathname} in production's Blob store: ${(error as Error).message}`);
          return null;
        }) : null);
  if (!result || result.statusCode !== 200) return null;
  return new Response(result.stream).text();
}

// ---- Which store has a file -----------------------------------------------------------------

/**
 * What a path is checked by: a version folder is complete once its manifest.json is in, so one
 * check covers every file in it; a draft's file is checked on its own.
 */
function probeFor(pathname: string) {
  const folder = /^(systems|kits|vendor)\/[^/]+\/[^/]+\//.exec(pathname);
  return folder ? `${folder[0]}manifest.json` : pathname;
}

/** Where each probe is, or is being looked for. Files never change once stored, so a find holds for good. */
const found = new Map<string, Promise<string | undefined>>();

/** The store to sign a path's link from: this deployment's own, unless only production's has it. */
function storeFor(pathname: string): Promise<string | undefined> {
  if (!productionStore) return Promise.resolve(undefined);
  const probe = probeFor(pathname);
  // Paths in one folder share one check, even while it's running.
  let where = found.get(probe);
  if (!where) {
    where = locate(probe, productionStore);
    found.set(probe, where);
    // In neither store yet: forget it, so the next link checks again.
    where.then((store) => store === MISSING && found.delete(probe));
  }
  return where.then((store) => (store === MISSING ? undefined : store));
}

const MISSING = "missing";

async function locate(probe: string, production: string): Promise<string | undefined> {
  if (await exists(probe).catch(() => false)) return undefined;
  try {
    if (await exists(probe, production)) return production;
  } catch (error) {
    // Production's store turned this preview away: its links stay on the preview's own store.
    console.warn(`Couldn't check ${probe} in production's Blob store: ${(error as Error).message}`);
  }
  return MISSING;
}

// ---- Links for frames -------------------------------------------------------------------

const tokens = new Map<string, IssuedSignedToken>();

async function signingToken(storeId?: string) {
  // One token per store for a couple of hours per instance; links are signed from it locally.
  const key = storeId ?? "";
  let token = tokens.get(key);
  if (!token || token.validUntil - Date.now() < 65 * 60 * 1000) {
    token = await issueSignedToken({ pathname: "*", operations: ["get"], validUntil: Date.now() + 2 * 60 * 60 * 1000, ...(storeId ? { storeId } : {}) });
    tokens.set(key, token);
  }
  return token;
}

// Off Vercel, links point at the /published route, signed the same way in spirit: a frame has no
// origin, so it sends no session cookie, and the route checks the link instead. The key is made
// per server process and kept in memory (across reloads in development): restarting the server
// turns old links down, and reloading the page gets new ones.

const keyHolder = globalThis as typeof globalThis & { __publishedLinkKey?: Buffer };

function localSignature(pathname: string, validUntil: number) {
  keyHolder.__publishedLinkKey ??= randomBytes(32);
  return createHmac("sha256", keyHolder.__publishedLinkKey).update(`${pathname}\n${validUntil}`).digest("base64url");
}

/** Whether a /published link was signed by this server for this path, and hasn't expired. */
export function verifyLocalLink(pathname: string, expires: string | null, signature: string | null) {
  if (!expires || !signature || !/^\d{1,15}$/.test(expires) || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(localSignature(pathname, Number(expires)));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Signed links to read these paths, valid for 30 to 60 minutes. The expiry is rounded to the half
 * hour, so the same file gets the same link for a while and the browser's cache keeps working.
 */
export async function signedLinks(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths)];
  const half = 30 * 60 * 1000;
  const validUntil = Math.ceil((Date.now() + half) / half) * half;
  if (!onVercel) {
    return Object.fromEntries(unique.map((p) => [p, `/published/${p}?expires=${validUntil}&signature=${localSignature(p, validUntil)}`]));
  }
  const links = await Promise.all(
    unique.map(async (pathname) => {
      const signing = await signingToken(await storeFor(pathname));
      const { presignedUrl } = await presignUrl(signing, { operation: "get", pathname, access: "private", validUntil });
      return [pathname, presignedUrl] as const;
    }),
  );
  return Object.fromEntries(links);
}
