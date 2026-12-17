// Who is asking, checked on the server. Every page, layout, route handler and
// server action starts with `await requireUser()` or `await requireRole(min)`;
// `pnpm check:auth` fails the build when one doesn't. proxy.ts only sends
// signed-out people to sign in: it is never the check.
//
// MCP tools have their own check, `requireMcpRole` in lib/mcp/actor.ts, since
// Claude signs in with an OAuth token, not a session.

import "server-only";
import { auth, clerkClient, type User } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { hasRole, higherRole, parseRole, teamRole, type Role } from "./roles";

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
  // A token without a role may be older than the person's role, or they may have a team email.
  const role = parseRole(sessionClaims?.role) ?? (await lookUpRole(userId));
  if (!role) redirect("/no-access");
  if (!hasRole(role, min)) notFound();
  return { userId, role };
}

/**
 * A person's role, read from Clerk rather than a session token, which can be a minute behind.
 * Someone who has never had a role and has a verified email at a team domain gets that domain's role (TEAM_ROLES), saved
 * on their user so their next token carries it. A role key an Admin set stays as it is, even one
 * that isn't a role, like "none": that keeps a team email out. Null for no role, or no such user.
 */
export async function lookUpRole(userId: string): Promise<Role | null> {
  const clerk = await clerkClient();
  let user: User;
  try {
    user = await clerk.users.getUser(userId);
  } catch (error) {
    if ((error as { status?: number }).status === 404) return null;
    throw error;
  }
  const { role, saved } = roleOf(user);
  if (role && !saved) await clerk.users.updateUserMetadata(userId, { publicMetadata: { role } });
  return role;
}

/**
 * The role a Clerk user has, without saving anything: the role key an Admin or an invitation set,
 * even one that isn't a role, like "none"; or the highest team domain role among its verified emails with no key yet,
 * which `saved: false` marks. lookUpRole saves that one; the Members page shows it as it is.
 */
export function roleOf(user: User): { role: Role | null; saved: boolean } {
  if (Object.hasOwn(user.publicMetadata ?? {}, "role")) return { role: parseRole(user.publicMetadata.role), saved: true };
  const role = user.emailAddresses
    .filter((email) => email.verification?.status === "verified")
    .reduce<Role | null>((best, email) => higherRole(best, teamRole(email.emailAddress)), null);
  return { role, saved: false };
}
