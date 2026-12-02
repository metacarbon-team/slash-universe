// Public: the OAuth protected resource metadata for /mcp (RFC 9728). MCP
// clients read it, before they sign in, to find Clerk as the authorization
// server and the scopes to ask for. It holds no data and needs no role.

import { metadataCorsHandler, protectedResourceMetadataHandler } from "@clerk/mcp-tools/next";
import { mcpAuthOptions } from "@/lib/mcp/options";

// Built at the first request, when the deployment's URLs and Clerk keys are there.
let metadata: ((req: Request) => Response) | undefined;

function GET(req: Request) {
  metadata ??= protectedResourceMetadataHandler({ ...mcpAuthOptions(), properties: { resource_name: "Slash Universe" } });
  return metadata(req);
}

const OPTIONS = metadataCorsHandler();

export { GET, OPTIONS };
