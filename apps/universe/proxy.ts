// Sends signed-out people to Clerk's hosted sign-in, for every page but two:
// the MCP endpoint, which checks its own bearer tokens, and /.well-known, the
// public OAuth metadata MCP clients read before they sign in. This is a
// convenience, not the check: every page, route, action and tool checks the
// role itself (lib/auth.ts, lib/mcp/actor.ts).

import { clerkMiddleware } from "@clerk/nextjs/server";

function isPublic(pathname: string) {
  return pathname === "/mcp" || pathname.startsWith("/mcp/") || pathname.startsWith("/.well-known/");
}

export default clerkMiddleware(async (auth, req) => {
  if (isPublic(req.nextUrl.pathname)) return;
  await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
    // And for published system files, though they end in .js, .css or .woff2: their route checks
    // the session, which needs Clerk's middleware to have run
    "/published/(.*)",
    // Clerk's frontend API routes
    "/__clerk/(.*)",
  ],
};
