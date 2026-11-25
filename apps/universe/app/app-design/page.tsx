// All canvases in the App design space. Claude creates them over MCP; this
// page lists them, newest change first.

import { Button, CodeBlock, EmptyState, PageHeader, Popover, PopoverPopup, PopoverTrigger } from "@slash-universe/internal-app";
import { Browser, Sparkle } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { listCanvases } from "@/lib/canvases";
import { getPeople } from "@/lib/people";
import { hasRole } from "@/lib/roles";
import { CanvasesTable, type CanvasRow } from "./canvases-table";

export const metadata: Metadata = { title: "All canvases · App design" };

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function stamp(date: Date) {
  return { iso: date.toISOString(), label: dateFormat.format(date) };
}

/** The command that connects Claude Code to this deployment. */
async function connectCommand() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `claude mcp add --transport http slash-universe ${proto}://${host}/mcp`;
}

export default async function CanvasesPage() {
  const viewer = await requireUser();
  const [canvases, command] = await Promise.all([listCanvases(), connectCommand()]);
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

  const connect = <CodeBlock code={command} language="shell" title="Claude Code" />;
  const canCreate = hasRole(viewer.role, "builder");

  return (
    <>
      <PageHeader
        title="All canvases"
        count={rows.length}
        actions={
          <Popover>
            <PopoverTrigger render={<Button icon={<Sparkle />}>Connect Claude</Button>} />
            <PopoverPopup title="Connect Claude" align="end" className="w-dialog">
              <div className="flex flex-col gap-3 px-2 pb-2">
                <p className="text-body-13 text-secondary">
                  Run this in a terminal, then sign in when Claude Code asks.{" "}
                  {canCreate ? "Your Claude can list, read and create canvases." : "As a Reviewer, your Claude can list and read canvases."}
                </p>
                {connect}
              </div>
            </PopoverPopup>
          </Popover>
        }
      />
      <div className="min-h-0 flex-1 overflow-auto">
        <CanvasesTable
          rows={rows}
          empty={
            <EmptyState
              icon={<Browser />}
              title="No canvases yet"
              description={
                canCreate
                  ? "Claude creates canvases over MCP. Connect Claude Code with this command, then ask it to start a canvas for a piece of work."
                  : "Builders create canvases with Claude. Each one shows up here as soon as it starts."
              }
            >
              {canCreate ? <div className="w-dialog text-left">{connect}</div> : null}
            </EmptyState>
          }
        />
      </div>
    </>
  );
}
