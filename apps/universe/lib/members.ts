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

/**
 * Everyone a canvas can be assigned to: the people with a role, by name. Kept for a few minutes,
 * since a canvas page refreshes every few seconds; the actions that assign check again with
 * fetchUsers, so a stale list never assigns someone who has lost their role.
 */
let assignable: { people: Person[]; at: number } | null = null;
const ASSIGNABLE_FOR = 5 * 60_000;

export async function listAssignable(): Promise<Person[]> {
  if (assignable && Date.now() - assignable.at < ASSIGNABLE_FOR) return assignable.people;
  const users = await fetchUsers();
  const people = users
    .filter((user) => roleOf(user).role)
    .map(toPerson)
    .sort((a, b) => a.name.localeCompare(b.name));
  assignable = { people, at: Date.now() };
  return people;
}

/** The person with this id or email, if they have a role, or null. Asks Clerk, not the cached list. */
export async function findAssignable(idOrEmail: string): Promise<Person | null> {
  const wanted = idOrEmail.trim().toLowerCase();
  const users = await fetchUsers();
  const user = users.find((u) => u.id.toLowerCase() === wanted || u.emailAddresses.some((e) => e.emailAddress.toLowerCase() === wanted));
  return user && roleOf(user).role ? toPerson(user) : null;
}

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
