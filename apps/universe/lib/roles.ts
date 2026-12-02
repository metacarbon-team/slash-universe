// The three roles, lowest first. A person's role is `publicMetadata.role` on
// their Clerk user and reaches the app as the session claim `role`. An Admin
// sets it, or an invitation's metadata does; someone with a verified email at a
// team domain gets TEAM_ROLE the first time they're seen (lib/auth.ts). Anyone
// else without one gets nothing.

export const ROLES = ["reviewer", "builder", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAMES: Record<Role, string> = { reviewer: "Reviewer", builder: "Builder", admin: "Admin" };

/** Email domains whose people get in without an invite, and the role they start with. */
export const TEAM_DOMAINS = ["slash.com", "metacarbon.com"] as const;
export const TEAM_ROLE: Role = "reviewer";

/** Whether the address is at a team domain itself, not a subdomain of one. */
export function isTeamEmail(address: string): boolean {
  const domain = address.slice(address.lastIndexOf("@") + 1).toLowerCase();
  return address.includes("@") && (TEAM_DOMAINS as readonly string[]).includes(domain);
}

/** The role, if the value is one; anything else, missing or misspelled, is no role. */
export function parseRole(value: unknown): Role | null {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value) ? (value as Role) : null;
}

/** Whether `role` can do what `min` can: an Admin can do what a Builder can. */
export function hasRole(role: Role | null, min: Role): role is Role {
  return role !== null && ROLES.indexOf(role) >= ROLES.indexOf(min);
}
