// The MCP endpoint Claude connects to:
//
//   claude mcp add --transport http slash-universe https://<this app>/mcp
//
// withClerkMcpAuth verifies the Clerk OAuth token on every request, with this
// endpoint's URL as its audience, and answers anything else with a 401 that
// points to /.well-known/oauth-protected-resource/mcp. Then the person's role,
// looked up in Clerk, picks the server: one per role, with only its tools.
// Each tool checks the role again before it runs (lib/mcp/tools.ts).

import { withClerkMcpAuth } from "@clerk/mcp-tools/next";
import type { AuthInfo } from "@modelcontextprotocol/server";
import { createMcpHandler } from "mcp-handler";
import { roleFor } from "@/lib/mcp/actor";
import { mcpAuthOptions } from "@/lib/mcp/options";
import { instructionsFor, registerTools } from "@/lib/mcp/tools";
import type { Role } from "@/lib/roles";

const serverInfo = { name: "slash-universe", version: "0.1.0" };

function serverFor(role: Role | null) {
  return createMcpHandler((server) => registerTools(server, role), { serverInfo, instructions: instructionsFor(role) });
}

const servers = {
  reviewer: serverFor("reviewer"),
  builder: serverFor("builder"),
  admin: serverFor("admin"),
  none: serverFor(null),
};

async function byRole(req: Request) {
  // Set by withClerkMcpAuth once the token checks out.
  const role = await roleFor((req as Request & { auth?: AuthInfo }).auth);
  return servers[role ?? "none"](req);
}

// Built at the first request, when the deployment's URLs and Clerk keys are there.
let authenticated: ((req: Request) => Promise<Response>) | undefined;

function mcp(req: Request) {
  authenticated ??= withClerkMcpAuth(byRole, mcpAuthOptions());
  return authenticated(req);
}

export { mcp as GET, mcp as POST, mcp as DELETE };
