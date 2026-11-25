// Public: Clerk's OAuth authorization server metadata (RFC 8414), relayed for
// MCP clients that look for it on this origin instead of following the
// protected resource metadata. It holds no data and needs no role.

import { authorizationServerMetadataHandler, metadataCorsHandler } from "@clerk/mcp-tools/next";

// Built at the first request, when the Clerk keys are there.
let metadata: (() => Promise<Response>) | undefined;

function GET() {
  metadata ??= authorizationServerMetadataHandler();
  return metadata();
}

const OPTIONS = metadataCorsHandler();

export { GET, OPTIONS };
