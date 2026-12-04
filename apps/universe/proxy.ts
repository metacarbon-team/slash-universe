// Sends signed-out people to Clerk's hosted sign-in, for every page but three:
// the MCP endpoint, which checks its own bearer tokens; /.well-known, the
// public OAuth metadata MCP clients read before they sign in; and /published,
// which frames read with signed links, sending no cookie. This is a
// convenience, not the check: every page, route, action and tool checks the
// role itself (lib/auth.ts, lib/mcp/actor.ts), and /published checks the link.

import { clerkMiddleware } from "@clerk/nextjs/server";

function isPublic(pathname: string) {
  return (
    pathname === "/mcp" || pathname.startsWith("/mcp/") || pathname.startsWith("/.well-known/") || pathname.startsWith("/published/")
  );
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
    // Clerk's frontend API routes
    "/__clerk/(.*)",
  ],
};
