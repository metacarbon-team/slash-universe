// Who Claude is acting for. OAuth tokens don't carry the session's role claim,
// so the role is looked up in Clerk for each request, the same way as for a
// page (a team email gets one): the route uses it to pick which tools to show,
// and every tool checks it again before it does anything.

import "server-only";
import { isClerkAuthInfo } from "@clerk/mcp-tools/next";
import type { AuthInfo } from "@modelcontextprotocol/server";
import { lookUpRole } from "../auth";
import { hasRole, ROLE_NAMES, TEAM_DOMAINS, type Role } from "../roles";

export type McpActor = { userId: string; role: Role; clientId: string | null };

/** A tool refused: the message is safe to show to Claude. */
export class McpRefusal extends Error {}

// One lookup per request: the route and the tool see the same auth info object.
const roles = new WeakMap<object, Promise<Role | null>>();

/** The role of the person behind a verified token, or null for none (or no verified token). */
export function roleFor(authInfo: AuthInfo | undefined): Promise<Role | null> {
  if (!isClerkAuthInfo(authInfo)) return Promise.resolve(null);
  let role = roles.get(authInfo);
  if (!role) {
    role = lookUpRole(authInfo.extra.userId);
    roles.set(authInfo, role);
  }
  return role;
}

/**
 * The first line of every MCP tool: the person behind the token, with at least
 * `min`. Throws an McpRefusal otherwise, which the SDK returns as a tool error.
 */
export async function requireMcpRole(ctx: { http?: { authInfo?: AuthInfo } }, min: Role): Promise<McpActor> {
  const authInfo = ctx.http?.authInfo;
  if (!isClerkAuthInfo(authInfo)) throw new McpRefusal("Not signed in to Slash Universe.");
  const role = await roleFor(authInfo);
  if (!role) throw new McpRefusal(`This account has no role in Slash Universe. Sign in with a ${TEAM_DOMAINS.join(" or ")} email, or ask an Admin for a role.`);
  if (!hasRole(role, min)) throw new McpRefusal(`This needs the ${ROLE_NAMES[min]} role or higher; this account is a ${ROLE_NAMES[role]}.`);
  return { userId: authInfo.extra.userId, role, clientId: authInfo.clientId || null };
}
