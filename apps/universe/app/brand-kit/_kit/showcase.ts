// The signed links a showcase lab's frame reads its files through (apps/universe/showcase). The
// frame is sandboxed, so it has an opaque origin and sends no session cookie: the lab's page checks
// the role and makes the link, and the files route checks the link. The signature goes in the path,
// not the query, so the labs' own relative links (../assets/…, ./cards/…) carry it to every file.
//
// The key is derived from CLERK_SECRET_KEY, which every run of the app has, so a link made on one
// server checks out on another.

import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";

/** The showcase folder (the app runs from apps/universe). */
export const SHOWCASE_DIR = resolve(process.cwd(), "showcase");

const HOUR = 3_600_000;

function key() {
  const secret = process.env.CLERK_SECRET_KEY;
  if (!secret) throw new Error("CLERK_SECRET_KEY isn't set, so showcase links can't be signed.");
  return createHmac("sha256", secret).update("slash-universe: brand kit showcase links").digest();
}

const sign = (validUntil: number) => createHmac("sha256", key()).update(`showcase\n${validUntil}`).digest("base64url");

/**
 * A link to a file in the showcase folder, like frames/21-card-lab.html. It's good for twelve to
 * thirteen hours, and the same for a whole hour, so the browser can revalidate what it has.
 */
export function showcaseLink(path: string) {
  const validUntil = (Math.floor(Date.now() / HOUR) + 13) * HOUR;
  return `/brand-kit/files/${validUntil}.${sign(validUntil)}/${path}`;
}

/** Whether a link's token was made here and hasn't run out. */
export function verifyShowcaseToken(token: string) {
  const match = /^(\d{1,15})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match || Number(match[1]) < Date.now()) return false;
  const expected = Buffer.from(sign(Number(match[1])));
  const given = Buffer.from(match[2]);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
