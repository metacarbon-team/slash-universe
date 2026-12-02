import { join } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Trace from the monorepo root: pnpm keeps every package there, in node_modules/.pnpm.
  outputFileTracingRoot: join(import.meta.dirname, "..", ".."),
  // esbuild converts Claude's draft files in the MCP route. It runs its own binary, so Next leaves
  // the package to Node. The trace finds the platform's binary by itself; the Linux one is listed
  // too, in case it doesn't.
  serverExternalPackages: ["esbuild"],
  outputFileTracingIncludes: {
    "/mcp": ["../../node_modules/.pnpm/@esbuild+linux-x64@*/node_modules/@esbuild/linux-x64/**/*"],
  },
};

export default nextConfig;
