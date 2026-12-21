// Who has a canvas open right now, for the avatars at the top of its right sidebar. An open canvas
// page says it's there every few seconds (`markPresent`, from the heartbeat action) and says when it
// leaves (`markGone`); the page's own refresh reads everyone back (`listPresent`).
//
// Seconds behind, not instant: someone shows up within a heartbeat of opening the canvas and goes
// within a refresh of closing it, or within PRESENT_FOR if their tab just vanished.

import "server-only";
import { and, desc, eq, gt, lt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getPeople, type Person } from "./people";

/** How often an open page says it's there. */
export const HEARTBEAT = 15_000;
/** Someone not heard from in this long has left: a heartbeat missed, and some slack for a slow one. */
const PRESENT_FOR = 45_000;
/** Rows this old are swept, now and then, by whoever is writing. */
const SWEEP_AFTER = 24 * 60 * 60_000;
let sweptAt = 0;

export type Presence = Person & {
  /** The page of the canvas they're on, by key; null before their board has picked one. */
  page: string | null;
  /** Their tab is in the background. */
  idle: boolean;
};

/** Say this person has the canvas open in this tab, on this page. Never throws: presence mustn't break the page. */
export async function markPresent(canvasId: string, userId: string, tab: string, page: string | null, idle: boolean) {
  const t = schema.canvasPresence;
  try {
    await getDb()
      .insert(t)
      .values({ canvasId, userId, tab, page, idle })
      .onConflictDoUpdate({ target: [t.canvasId, t.userId, t.tab], set: { page, idle, lastSeenAt: sql`now()` } });
    const now = Date.now();
    if (now - sweptAt > 60 * 60_000) {
      sweptAt = now;
      await getDb()
        .delete(t)
        .where(lt(t.lastSeenAt, sql`now() - make_interval(secs => ${SWEEP_AFTER / 1000})`));
    }
  } catch (error) {
    console.error("Couldn't record who's on the canvas", error);
  }
}

/** Say this tab closed the canvas, so it goes at the next refresh rather than after PRESENT_FOR. The person's other tabs stay. */
export async function markGone(canvasId: string, userId: string, tab: string) {
  const t = schema.canvasPresence;
  try {
    await getDb()
      .delete(t)
      .where(and(eq(t.canvasId, canvasId), eq(t.userId, userId), eq(t.tab, tab)));
  } catch (error) {
    console.error("Couldn't record that someone left the canvas", error);
  }
}

/**
 * Everyone with the canvas open, the people who came most recently first. The viewer is always in it,
 * even before their first heartbeat lands, so they never see the stack without themselves. Never
 * throws: without presence the page still works.
 */
export async function listPresent(canvasId: string, viewerId: string): Promise<Presence[]> {
  const t = schema.canvasPresence;
  // One row a person, however many tabs: away only when every tab is, on the page of their most
  // recent tab that isn't away. The cap counts people, not tabs.
  let rows: { userId: string; page: string | null; idle: boolean }[] = [];
  try {
    const seen = sql`max(${t.lastSeenAt})`;
    rows = await getDb()
      .select({
        userId: t.userId,
        page: sql<string | null>`(array_agg(${t.page} order by ${t.idle}, ${t.lastSeenAt} desc))[1]`,
        idle: sql<boolean>`bool_and(${t.idle})`,
      })
      .from(t)
      .where(and(eq(t.canvasId, canvasId), gt(t.lastSeenAt, sql`now() - make_interval(secs => ${PRESENT_FOR / 1000})`)))
      .groupBy(t.userId)
      .orderBy(desc(seen), t.userId)
      .limit(100);
  } catch (error) {
    console.error("Couldn't read who's on the canvas", error);
  }
  const byUser = new Map(rows.map((r) => [r.userId, { page: r.page, idle: r.idle }]));
  if (!byUser.has(viewerId)) byUser.set(viewerId, { page: null, idle: false });
  let people: Map<string, Person>;
  try {
    people = await getPeople(byUser.keys());
  } catch (error) {
    console.error("Couldn't look up who's on the canvas", error);
    return [];
  }
  return [...byUser].flatMap(([userId, r]) => {
    const person = people.get(userId);
    return person ? [{ ...person, page: r.page, idle: r.idle }] : [];
  });
}
