"use client";

// A canvas's status and who it's assigned to, in its panel under the title. A Builder and up picks
// them; everyone else reads them. Claude sets them with canvases_set_status and canvases_assign.

import { useState, useTransition } from "react";
import { Avatar, Badge, Select, type SelectItem } from "@slash-universe/internal-app";
import { CANVAS_STATUS, CANVAS_STATUS_VALUES, type CanvasStatus } from "@/lib/canvas-status";
import { saveAssignee, saveStatus } from "./status-actions";

export type AssigneeOption = { id: string; name: string; imageUrl: string | null };

const NO_ONE = "none";

const DOT = { info: "bg-info-solid", warning: "bg-warning-solid", success: "bg-success-solid" } as const;

const statusItems: SelectItem<CanvasStatus>[] = CANVAS_STATUS_VALUES.map((value) => ({
  value,
  label: CANVAS_STATUS[value].label,
  icon: <span className={`size-1.5 rounded-full ${DOT[CANVAS_STATUS[value].dot]}`} />,
}));

export function CanvasStatusFields({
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

  if (!canEdit) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-label-13 text-secondary">
        <Badge dot={CANVAS_STATUS[status].dot}>{CANVAS_STATUS[status].label}</Badge>
        {assignee ? (
          <span className="flex items-center gap-1.5">
            <Avatar size="sm" name={assignee.name} src={assignee.imageUrl ?? undefined} />
            {assignee.name}
          </span>
        ) : (
          <span className="text-tertiary">Not assigned</span>
        )}
      </div>
    );
  }

  // The current assignee stays in the list even if they've since lost their role.
  const everyone = assignee && !people.some((p) => p.id === assignee.id) ? [assignee, ...people] : people;
  const assigneeItems: SelectItem[] = [
    { value: NO_ONE, label: "Not assigned" },
    ...everyone.map((p) => ({ value: p.id, label: p.name, avatar: { name: p.name, src: p.imageUrl ?? undefined } })),
  ];

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <Select<CanvasStatus>
          size="sm"
          aria-label="Status"
          items={statusItems}
          value={status}
          onValueChange={(next) => next && save(() => saveStatus(canvasId, next))}
          className="min-w-0 flex-1"
        />
        <Select
          size="sm"
          aria-label="Assigned to"
          items={assigneeItems}
          value={assignee?.id ?? NO_ONE}
          onValueChange={(next) => save(() => saveAssignee(canvasId, !next || next === NO_ONE ? null : next))}
          className="min-w-0 flex-1"
        />
      </div>
      {problem ? <p className="text-body-12 text-danger">{problem}</p> : null}
    </div>
  );
}
