// Who is asking, checked on the server. Every page, layout, route handler and
// server action starts with `await requireUser()` or `await requireRole(min)`;
// `pnpm check:auth` fails the build when one doesn't. proxy.ts only sends
// signed-out people to sign in: it is never the check.
//
// MCP tools have their own check, `requireMcpRole` in lib/mcp/actor.ts, since
// Claude signs in with an OAuth token, not a session.

import "server-only";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { hasRole, parseRole, type Role } from "./roles";

export type Viewer = { userId: string; role: Role };

/** Anyone signed in with a role. Signed out goes to sign-in; no role goes to /no-access. */
export async function requireUser(): Promise<Viewer> {
  return requireRole("reviewer");
}

/**
 * Someone with at least `min`. Signed out goes to sign-in, no role to /no-access,
 * and a lower role gets a 404, as if the page weren't there.
 */
export async function requireRole(min: Role): Promise<Viewer> {
  const { userId, sessionClaims, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();
  const role = parseRole(sessionClaims?.role);
  if (!role) redirect("/no-access");
  if (!hasRole(role, min)) notFound();
  return { userId, role };
}
