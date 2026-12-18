"use client";

// The Review panel, at the top of the right column above Comments: where the canvas's work stands,
// who it's assigned to, and a button that copies a link to it. A Builder and up changes status and
// assignee in place; everyone else reads them. Claude sets them with canvases_set_status and
// canvases_assign.

import { useEffect, useState, useTransition } from "react";
import { Check, LinkSimple } from "@phosphor-icons/react";
import { Avatar, Button, CanvasSidebarTitle, Property, PropertyList, Select, type SelectItem } from "@slash-universe/internal-app";
import { CANVAS_STATUS, CANVAS_STATUS_VALUES, type CanvasStatus } from "@/lib/canvas-status";
import { saveAssignee, saveStatus } from "./status-actions";

export type AssigneeOption = { id: string; name: string; imageUrl: string | null };

const NO_ONE = "none";

const DOT = { info: "bg-info-solid", warning: "bg-warning-solid", success: "bg-success-solid" } as const;

// The dot sits in a slot as wide as an avatar, so a status and an assignee line up.
const dot = (status: CanvasStatus) => (
  <span className="flex size-5 shrink-0 items-center justify-center">
    <span className={`size-1.5 rounded-full ${DOT[CANVAS_STATUS[status].dot]}`} />
  </span>
);

const statusItems: SelectItem<CanvasStatus>[] = CANVAS_STATUS_VALUES.map((value) => ({
  value,
  label: CANVAS_STATUS[value].label,
  icon: dot(value),
}));

export function ReviewPanel({
  canvasId,
  status,
  assignee,
  people,
  canEdit,
}: {
  canvasId: string;
  status: CanvasStatus;
  assignee: AssigneeOption | null;
  /** Everyone it can be assigned to; empty when the viewer can't edit. */
  people: AssigneeOption[];
  canEdit: boolean;
}) {
  const [problem, setProblem] = useState<string | null>(null);
  const [, startSaving] = useTransition();
  const save = (work: () => Promise<{ ok: true } | { ok: false; problem: string }>) =>
    startSaving(async () => {
      const result = await work();
      setProblem(result.ok ? null : result.problem);
    });

  // The current assignee stays in the list even if they've since lost their role.
  const everyone = assignee && !people.some((p) => p.id === assignee.id) ? [assignee, ...people] : people;
  const assigneeItems: SelectItem[] = [
    { value: NO_ONE, label: "Not assigned" },
    ...everyone.map((p) => ({ value: p.id, label: p.name, avatar: { name: p.name, src: p.imageUrl ?? undefined, shape: "square" as const } })),
  ];

  return (
    <>
      <CanvasSidebarTitle title="Review" actions={<CopyLink />} className="pb-1" />
      <PropertyList className="pt-1">
        <Property label="Status">
          {canEdit ? (
            <Select<CanvasStatus>
              variant="ghost"
              size="sm"
              aria-label="Status"
              items={statusItems}
              value={status}
              onValueChange={(next) => next && save(() => saveStatus(canvasId, next))}
              // The dot's slot is as wide as an avatar, so it takes the avatar's inset too.
              className="w-full pl-1"
            />
          ) : (
            <span className="flex items-center gap-2">
              {dot(status)}
              {CANVAS_STATUS[status].label}
            </span>
          )}
        </Property>
        <Property label="Assigned to">
          {canEdit ? (
            <Select
              variant="ghost"
              size="sm"
              aria-label="Assigned to"
              items={assigneeItems}
              value={assignee?.id ?? NO_ONE}
              onValueChange={(next) => save(() => saveAssignee(canvasId, !next || next === NO_ONE ? null : next))}
              className="w-full"
            />
          ) : assignee ? (
            <span className="flex min-w-0 items-center gap-2">
              <Avatar size="sm" shape="square" name={assignee.name} src={assignee.imageUrl ?? undefined} />
              <span className="truncate">{assignee.name}</span>
            </span>
          ) : (
            <span className="text-tertiary">Not assigned</span>
          )}
        </Property>
      </PropertyList>
      {problem ? <p className="pt-1 text-body-12 text-danger">{problem}</p> : null}
    </>
  );
}

/** Copies the page's address, with the page of the canvas it's on, and says how it went for a moment. */
function CopyLink() {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), result === "copied" ? 2000 : 4000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <Button
      size="xs"
      icon={result === "copied" ? <Check /> : <LinkSimple />}
      onClick={() => {
        navigator.clipboard.writeText(window.location.href).then(
          () => setResult("copied"),
          () => setResult("failed"),
        );
      }}
      title={result === "failed" ? "The browser didn't allow copying. Copy the address bar instead." : undefined}
      aria-live="polite"
    >
      {result === "copied" ? "Link copied" : result === "failed" ? "Couldn't copy" : "Copy link"}
    </Button>
  );
}
