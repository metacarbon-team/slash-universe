// All canvases in the App design space. Claude creates them over MCP; this
// page lists them, newest change first.

import { EmptyState, PageHeader } from "@slash-universe/internal-app";
import { Browser } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { listCanvases } from "@/lib/canvases";
import { getPeople } from "@/lib/people";
import { hasRole } from "@/lib/roles";
import { CanvasesTable, type CanvasRow } from "./canvases-table";
import { ConnectClaude } from "./connect-claude";

export const metadata: Metadata = { title: "All canvases · App design" };

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function stamp(date: Date) {
  return { iso: date.toISOString(), label: dateFormat.format(date) };
}

/** This deployment's MCP endpoint, as the person reached the page. */
async function mcpUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}/mcp`;
}

export default async function CanvasesPage() {
  const viewer = await requireUser();
  const [canvases, url] = await Promise.all([listCanvases(), mcpUrl()]);
  const people = await getPeople(canvases.map((canvas) => canvas.createdBy));

  const rows: CanvasRow[] = canvases.map((canvas) => {
    const creator = people.get(canvas.createdBy);
    return {
      id: canvas.id,
      title: canvas.title,
      description: canvas.description,
      creator: { name: creator?.name ?? "Unknown person", imageUrl: creator?.imageUrl ?? null },
      created: stamp(canvas.createdAt),
      updated: stamp(canvas.updatedAt),
    };
  });

  const canCreate = hasRole(viewer.role, "builder");

  return (
    <>
      <PageHeader title="All canvases" count={rows.length} actions={<ConnectClaude mcpUrl={url} canCreate={canCreate} />} />
      <div className="min-h-0 flex-1 overflow-auto">
        <CanvasesTable
          rows={rows}
          empty={
            <EmptyState
              icon={<Browser />}
              title="No canvases yet"
              description={
                canCreate
                  ? "Claude creates canvases over MCP. Connect Claude, then ask it to start a canvas for a piece of work."
                  : "Builders create canvases with Claude. Each one shows up here as soon as it starts."
              }
            >
              {canCreate ? <ConnectClaude mcpUrl={url} canCreate variant="cta" /> : null}
            </EmptyState>
          }
        />
      </div>
    </>
  );
}
