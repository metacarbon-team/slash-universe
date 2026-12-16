// Everyone with access to Slash Universe, the people waiting for it, and the
// invitations nobody has accepted yet, for the Members page in settings. On the server only; the page
// and its actions check that the viewer is an Admin before they call these.
// People are Clerk users and their roles live on them (lib/roles.ts), so this
// asks Clerk each time rather than keeping a copy.

import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { cache } from "react";
import { roleOf } from "./auth";
import { toPerson, type Person } from "./people";
import { parseRole, type Role } from "./roles";

export type Member = Person & { role: Role; lastActiveAt: number | null };
export type PendingInvitation = { id: string; email: string; role: Role | null; createdAt: number };
export type WaitingPerson = Person & { signedUpAt: number };

/** Every Clerk user, oldest first. Not cached: the actions read it right before they change someone. */
export async function fetchUsers(): Promise<User[]> {
  const clerk = await clerkClient();
  const users: User[] = [];
  let startingAfter: string | undefined;
  // Clerk lists up to 500 users a page.
  for (;;) {
    const { data } = await clerk.users.getUserList({ limit: 500, orderBy: "+created_at", ...(startingAfter ? { startingAfter } : {}) });
    users.push(...data);
    if (data.length < 500) return users;
    startingAfter = data[data.length - 1].id;
  }
}

/**
 * The people with a role. Someone an Admin removed has the role key "none", and someone who signed
 * up without an invite or a team email has none, so neither is here. Once per request: the
 * settings layout counts them and the page lists them.
 */
export const listMembers = cache(async (): Promise<Member[]> => {
  const users = await usersThisRequest();
  return users.flatMap((user) => {
    const { role } = roleOf(user);
    if (!role) return [];
    // Clerk keeps last activity to the day; a sign-in is exact, so take whichever is later.
    const lastActiveAt = Math.max(user.lastActiveAt ?? 0, user.lastSignInAt ?? 0) || null;
    return [{ ...toPerson(user), role, lastActiveAt }];
  });
});

/**
 * People who signed up without an invite or a team email and have never had a role key: they see
 * /no-access until an Admin gives them a role. Someone an Admin removed or declined has the key
 * "none", so they aren't here.
 */
export const listWaiting = cache(async (): Promise<WaitingPerson[]> => {
  const users = await usersThisRequest();
  return users.flatMap((user) => {
    const { role, saved } = roleOf(user);
    return role || saved ? [] : [{ ...toPerson(user), signedUpAt: user.createdAt }];
  });
});

/** Every Clerk user, read once per request for the lists above. */
const usersThisRequest = cache(fetchUsers);

/** Invitations waiting to be accepted, newest first, with the role each one gives. */
export const listInvitations = cache(async (): Promise<PendingInvitation[]> => {
  const clerk = await clerkClient();
  const { data } = await clerk.invitations.getInvitationList({ status: "pending", limit: 500 });
  return data.map((invitation) => ({
    id: invitation.id,
    email: invitation.emailAddress,
    // One sent from Clerk's dashboard may carry no role; the person gets none until an Admin gives one.
    role: parseRole(invitation.publicMetadata?.role),
    createdAt: invitation.createdAt,
  }));
});
