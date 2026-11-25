// The three roles, lowest first. A person's role is `publicMetadata.role` on
// their Clerk user, set by an Admin, and reaches the app as the session claim
// `role`. Someone without one gets nothing.

export const ROLES = ["reviewer", "builder", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAMES: Record<Role, string> = { reviewer: "Reviewer", builder: "Builder", admin: "Admin" };

/** The role, if the value is one; anything else, missing or misspelled, is no role. */
export function parseRole(value: unknown): Role | null {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value) ? (value as Role) : null;
}

/** Whether `role` can do what `min` can: an Admin can do what a Builder can. */
export function hasRole(role: Role | null, min: Role): role is Role {
  return role !== null && ROLES.indexOf(role) >= ROLES.indexOf(min);
}
