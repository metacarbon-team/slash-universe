// How the Members page says roles and counts in a sentence, like "Maya Chen is now a builder".

import { ROLE_NAMES, type Role } from "@/lib/roles";

/** "builder", for the middle of a sentence. */
export const roleWord = (role: Role) => ROLE_NAMES[role].toLowerCase();

/** "a builder", "an admin". */
export const aRole = (role: Role) => `${role === "admin" ? "an" : "a"} ${roleWord(role)}`;

/** "1 person", "3 people". */
export const people = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

/** "Maya Chen", "Maya Chen and Jonah Park", "Maya Chen, Jonah Park and 3 others". */
export function names(list: string[]) {
  if (list.length <= 2) return list.join(" and ");
  if (list.length === 3) return `${list[0]}, ${list[1]} and ${list[2]}`;
  return `${list[0]}, ${list[1]} and ${list.length - 2} others`;
}
