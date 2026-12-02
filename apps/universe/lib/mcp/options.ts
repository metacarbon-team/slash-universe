// What the MCP endpoint and its OAuth metadata share. `resourceUrl` lists the
// public URLs Claude connects to, one per origin: a token's audience must be
// the URL of the origin it is used on, so a token issued for one doesn't pass
// on another, and a request to any other origin gets a 421.

import type { McpAuthOptions } from "@clerk/mcp-tools/next";

/** The test domain, assigned to the test path branch on Vercel Preview. */
const TEST_ORIGIN = "https://slash-universe-testing.vercel.app";

function publicOrigins() {
  const origins = new Set<string>();
  for (const host of [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL]) {
    if (host) origins.add(`https://${host}`);
  }
  if (process.env.VERCEL_ENV === "preview") origins.add(TEST_ORIGIN);
  if (!process.env.VERCEL) origins.add("http://localhost:3000");
  return [...origins];
}

/** Read at the first request, not at build time, when the deployment's URLs and keys are there. */
export function mcpAuthOptions() {
  return {
    resourceUrl: publicOrigins().map((origin) => `${origin}/mcp`),
    requiredScopes: ["profile", "email"],
    // Every MCP request needs a token, listing tools included: what a person can
    // list depends on their role.
    discoverable: false,
  } satisfies McpAuthOptions;
}
