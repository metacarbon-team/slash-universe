// All canvases in the App design space. Claude creates them over MCP; this
// page lists them, newest change first.

import { EmptyState } from "@slash-universe/internal-app";
import { Browser } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { CanvasLink } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { listCanvases } from "@/lib/canvases";
import { listAssignable } from "@/lib/members";
import { getPeople } from "@/lib/people";
import { hasRole } from "@/lib/roles";
import { CanvasesView, type CanvasRow } from "./canvases-view";
import { ConnectClaude } from "./connect-claude";

export const metadata: Metadata = { title: "All canvases · App design" };


function stamp(date: Date) {
  return { at: date.getTime(), iso: date.toISOString() };
}

/** The ticket a canvas is for, like DES-865, from its first Linear issue link. */
function ticketOf(links: CanvasLink[]) {
  for (const link of links) {
    const match = /^https:\/\/linear\.app\/[^/]+\/issue\/([A-Za-z][A-Za-z0-9]*-\d+)/.exec(link.url);
    if (match) return match[1].toUpperCase();
  }
  return null;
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
  const people = await getPeople(canvases.flatMap((canvas) => (canvas.assigneeId ? [canvas.assigneeId] : [])));

  const rows: CanvasRow[] = canvases.map((canvas) => {
    const assignee = canvas.assigneeId ? people.get(canvas.assigneeId) : null;
    return {
      id: canvas.id,
      title: canvas.title,
      ticket: ticketOf(canvas.links),
      description: canvas.description,
      status: canvas.status,
      assignee: canvas.assigneeId ? { id: canvas.assigneeId, name: assignee?.name ?? "Someone who left", imageUrl: assignee?.imageUrl ?? null } : null,
      links: canvas.links,
      created: stamp(canvas.createdAt),
      updated: stamp(canvas.updatedAt),
    };
  });

  const canCreate = hasRole(viewer.role, "builder");
  // Builders and up reassign straight from the list, like on the canvas page.
  const assignable = canCreate ? await listAssignable() : null;

  return (
    <CanvasesView
      rows={rows}
      assignable={assignable}
      actions={<ConnectClaude mcpUrl={url} canCreate={canCreate} />}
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
  );
}
