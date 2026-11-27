// People are Clerk users; records store their ids. These look up the names and
// roles to show, on the server only.

import "server-only";
import { clerkClient, type User } from "@clerk/nextjs/server";
import { parseRole, type Role } from "./roles";

export type Person = { id: string; name: string; email: string | null; imageUrl: string | null; role: Role | null };

function toPerson(user: User): Person {
  const email = user.primaryEmailAddress?.emailAddress ?? null;
  const name = user.fullName || user.username || email || "Unknown person";
  return { id: user.id, name, email, imageUrl: user.hasImage ? user.imageUrl : null, role: parseRole(user.publicMetadata?.role) };
}

/** One person, or null when the id isn't a user (any more). Other Clerk errors throw. */
export async function getPerson(userId: string): Promise<Person | null> {
  const clerk = await clerkClient();
  try {
    return toPerson(await clerk.users.getUser(userId));
  } catch (error) {
    if ((error as { status?: number }).status === 404) return null;
    throw error;
  }
}

/**
 * Names and photos to show, looked up again after a few minutes. Pages that refresh every few
 * seconds (a canvas and its comments) would otherwise ask Clerk each time. Roles aren't read from
 * here: requireMcpRole asks getPerson on every request.
 */
const shown = new Map<string, { person: Person | null; at: number }>();
const SHOWN_FOR = 5 * 60_000;

/** The people behind these ids, by id. Ids that aren't users are left out. */
export async function getPeople(userIds: Iterable<string>): Promise<Map<string, Person>> {
  const ids = [...new Set(userIds)];
  const people = new Map<string, Person>();
  const now = Date.now();
  const missing: string[] = [];
  for (const id of ids) {
    const hit = shown.get(id);
    if (hit && now - hit.at < SHOWN_FOR) {
      if (hit.person) people.set(id, hit.person);
    } else missing.push(id);
  }
  if (!missing.length) return people;
  const clerk = await clerkClient();
  // Clerk lists up to 500 users a page.
  for (let i = 0; i < missing.length; i += 500) {
    const batch = missing.slice(i, i + 500);
    const { data } = await clerk.users.getUserList({ userId: batch, limit: 500 });
    const found = new Map(data.map((user) => [user.id, toPerson(user)]));
    for (const id of batch) {
      const person = found.get(id) ?? null;
      shown.set(id, { person, at: now });
      if (person) people.set(id, person);
    }
  }
  return people;
}
