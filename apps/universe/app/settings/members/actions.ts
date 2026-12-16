"use server";

// What the Members page changes in Clerk. Each checks the role first, like every action, then asks
// Clerk again: a session token can be a minute behind, and these decide who gets in.
//
//   setRoles          give people a role, which approves someone waiting; Undo uses it to put
//                     roles back, access included, or with null to send someone back to waiting
//   removeAccess      take people's access away and sign them out
//   invite            invite someone by email with a role, or give a role back to someone who had one
//   revokeInvitation  take back an invitation nobody has accepted yet
//
// None of them leaves Slash Universe without an Admin.

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { lookUpRole, requireRole, roleOf } from "@/lib/auth";
import { fetchUsers } from "@/lib/members";
import { toPerson } from "@/lib/people";
import { ROLES, type Role } from "@/lib/roles";

/**
 * What an action did. `left` means the viewer is no longer an Admin, so the page should send them
 * on; `restored` names someone an invite gave a role back to, rather than inviting.
 */
export type MemberActionResult =
  | { ok: true; left?: boolean; restored?: string }
  | { ok: false; message: string; field?: "email" };

/** A role key that isn't a role. Kept on a removed person, it keeps a team email out too (lib/auth.ts). */
const NO_ACCESS = "none";

const userId = z.string().regex(/^user_[A-Za-z0-9]+$/);
const userIds = z.array(userId).min(1).max(500);
/** A null role takes the role key away, so the person waits for access again. */
const roleChanges = z.array(z.object({ userId, role: z.enum(ROLES).nullable() })).min(1).max(500);
const invitationId = z.string().regex(/^inv_[A-Za-z0-9]+$/);

const NOT_ADMIN = { ok: false, message: "Only an Admin can change members. Your role changed; reload the page." } as const;
const LAST_ADMIN = { ok: false, message: "Slash Universe needs an Admin. Make someone else an Admin first." } as const;
const GONE = { ok: false, message: "Someone here no longer has an account. Reload the page and try again." } as const;

/** Whether the viewer is an Admin by Clerk itself, not only by their session token. */
async function stillAdmin(id: string) {
  return (await lookUpRole(id)) === "admin";
}

/** How many Admins there would be once `next` happened: a user's new role, or null for no access. */
function adminsAfter(users: User[], next: Map<string, Role | null>) {
  return users.filter((user) => (next.has(user.id) ? next.get(user.id) : roleOf(user).role) === "admin").length;
}

export async function setRoles(changes: { userId: string; role: Role | null }[]): Promise<MemberActionResult> {
  const viewer = await requireRole("admin");
  const parsed = roleChanges.parse(changes);
  if (!(await stillAdmin(viewer.userId))) return NOT_ADMIN;
  const users = await fetchUsers();
  const ids = new Set(users.map((user) => user.id));
  if (parsed.some((change) => !ids.has(change.userId))) return GONE;
  const next = new Map<string, Role | null>(parsed.map((change) => [change.userId, change.role]));
  if (adminsAfter(users, next) === 0) return LAST_ADMIN;

  const clerk = await clerkClient();
  await Promise.all(
    parsed.map(async (change) => {
      // Null removes the key (Clerk merges metadata, and null deletes).
      await clerk.users.updateUserMetadata(change.userId, { publicMetadata: { role: change.role } });
      if (change.role === null) await signOutEverywhere(change.userId);
    }),
  );
  refresh();
  const own = next.get(viewer.userId);
  return { ok: true, left: own !== undefined && own !== "admin" };
}

/** Ends someone's sessions now, rather than when their session token next refreshes. */
async function signOutEverywhere(id: string) {
  const clerk = await clerkClient();
  const { data: sessions } = await clerk.sessions.getSessionList({ userId: id, status: "active", limit: 100 });
  await Promise.all(sessions.map((session) => clerk.sessions.revokeSession(session.id)));
}

export async function removeAccess(ids: string[]): Promise<MemberActionResult> {
  const viewer = await requireRole("admin");
  const parsed = userIds.parse(ids);
  if (!(await stillAdmin(viewer.userId))) return NOT_ADMIN;
  const users = await fetchUsers();
  const known = new Set(users.map((user) => user.id));
  if (parsed.some((id) => !known.has(id))) return GONE;
  if (adminsAfter(users, new Map(parsed.map((id) => [id, null]))) === 0) return LAST_ADMIN;

  const clerk = await clerkClient();
  await Promise.all(
    parsed.map(async (id) => {
      await clerk.users.updateUserMetadata(id, { publicMetadata: { role: NO_ACCESS } });
      await signOutEverywhere(id);
    }),
  );
  refresh();
  return { ok: true, left: parsed.includes(viewer.userId) };
}

export async function invite(input: { email: string; role: Role }): Promise<MemberActionResult> {
  const viewer = await requireRole("admin");
  const role = z.enum(ROLES).parse(input.role);
  const email = z.email().max(320).safeParse(String(input.email ?? "").trim().toLowerCase());
  if (!email.success) return { ok: false, field: "email", message: "Enter an email like name@slash.com" };
  if (!(await stillAdmin(viewer.userId))) return NOT_ADMIN;

  const clerk = await clerkClient();
  // Someone who already has an account can't be invited: give them the role instead, unless they have one.
  const { data: existing } = await clerk.users.getUserList({ emailAddress: [email.data], limit: 1 });
  if (existing[0]) {
    const { name } = toPerson(existing[0]);
    if (roleOf(existing[0]).role) return { ok: false, field: "email", message: `${name} already has access` };
    await clerk.users.updateUserMetadata(existing[0].id, { publicMetadata: { role } });
    refresh();
    return { ok: true, restored: name };
  }

  const { data: pending } = await clerk.invitations.getInvitationList({ status: "pending", query: email.data, limit: 10 });
  if (pending.some((invitation) => invitation.emailAddress.toLowerCase() === email.data)) {
    return { ok: false, field: "email", message: "Already invited. Revoke that invitation to send a new one." };
  }
  try {
    // The role travels in the invitation's metadata and lands on the user when they sign up.
    await clerk.invitations.createInvitation({ emailAddress: email.data, publicMetadata: { role }, redirectUrl: await appUrl(), notify: true });
  } catch (error) {
    if (isClerkAPIResponseError(error)) {
      return { ok: false, field: "email", message: error.errors[0]?.longMessage ?? error.errors[0]?.message ?? "Clerk couldn't send this invite." };
    }
    throw error;
  }
  refresh();
  return { ok: true };
}

export async function revokeInvitation(id: string): Promise<MemberActionResult> {
  const viewer = await requireRole("admin");
  const parsed = invitationId.parse(id);
  if (!(await stillAdmin(viewer.userId))) return NOT_ADMIN;
  const clerk = await clerkClient();
  await clerk.invitations.revokeInvitation(parsed);
  refresh();
  return { ok: true };
}

/** This deployment's home, as the Admin reached it: where an invitation lands after sign-up. */
async function appUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}/`;
}
