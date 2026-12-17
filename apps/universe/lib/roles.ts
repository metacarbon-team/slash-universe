// The three roles, lowest first. A person's role is `publicMetadata.role` on
// their Clerk user and reaches the app as the session claim `role`. An Admin
// sets it, or an invitation's metadata does; someone with a verified email at a
// team domain gets that domain's role the first time they're seen (lib/auth.ts).
// Anyone else without one gets nothing.

export const ROLES = ["reviewer", "builder", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAMES: Record<Role, string> = { reviewer: "Reviewer", builder: "Builder", admin: "Admin" };

/** Email domains whose people get in without an invite, and the role each starts with. */
export const TEAM_ROLES = { "slash.com": "reviewer", "metacarbon.com": "admin" } as const satisfies Record<string, Role>;
export const TEAM_DOMAINS = Object.keys(TEAM_ROLES) as (keyof typeof TEAM_ROLES)[];

/** The role an address starts with: its team domain's, for the domain itself, not a subdomain. Null off the team. */
export function teamRole(address: string): Role | null {
  if (!address.includes("@")) return null;
  const domain = address.slice(address.lastIndexOf("@") + 1).toLowerCase();
  return Object.hasOwn(TEAM_ROLES, domain) ? TEAM_ROLES[domain as keyof typeof TEAM_ROLES] : null;
}

/** The higher of two roles; null counts as lowest. */
export function higherRole(a: Role | null, b: Role | null): Role | null {
  if (a === null) return b;
  if (b === null) return a;
  return ROLES.indexOf(a) >= ROLES.indexOf(b) ? a : b;
}

/** The role, if the value is one; anything else, missing or misspelled, is no role. */
export function parseRole(value: unknown): Role | null {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value) ? (value as Role) : null;
}

/** Whether `role` can do what `min` can: an Admin can do what a Builder can. */
export function hasRole(role: Role | null, min: Role): role is Role {
  return role !== null && ROLES.indexOf(role) >= ROLES.indexOf(min);
}
