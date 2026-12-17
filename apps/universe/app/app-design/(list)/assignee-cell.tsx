"use client";

// Who a canvas is assigned to, changed straight from the list: a cell Select that reads like the
// cells beside it until it's hovered. Only for a Builder and up, like the picker on the canvas page;
// everyone else gets the plain cell. Picking saves at once; the row keeps the pick while it saves
// and goes back if the save fails.

import { Select, type SelectItem } from "@slash-universe/internal-app";
import { useOptimistic, useTransition, type SyntheticEvent } from "react";
import type { AssigneeOption } from "../[canvasId]/canvas-status";
import { saveAssignee } from "../[canvasId]/status-actions";

const NO_ONE = "none";

/** The row opens its canvas on a click or Enter; inside the picker, and its list, those only pick. */
const keepInside = (event: SyntheticEvent) => event.stopPropagation();

export function AssigneeCell({
  canvasId,
  assignee,
  people,
}: {
  canvasId: string;
  assignee: AssigneeOption | null;
  people: AssigneeOption[];
}) {
  const [current, setCurrent] = useOptimistic(assignee?.id ?? null);
  const [, startSaving] = useTransition();

  // The current assignee stays in the list even if they've since lost their role.
  const everyone = assignee && !people.some((p) => p.id === assignee.id) ? [assignee, ...people] : people;
  const items: SelectItem[] = [
    { value: NO_ONE, label: "Not assigned" },
    ...everyone.map((p) => ({ value: p.id, label: p.name, avatar: { name: p.name, src: p.imageUrl ?? undefined } })),
  ];

  return (
    <span className="flex min-w-0" onClick={keepInside} onPointerDown={keepInside} onPointerUp={keepInside} onKeyDown={keepInside}>
      <Select
        variant="cell"
        size="sm"
        aria-label="Assigned to"
        placeholder="Not assigned"
        items={items}
        value={current}
        onValueChange={(next) => {
          const id = next === NO_ONE ? null : next;
          if (id === current) return;
          startSaving(async () => {
            setCurrent(id);
            await saveAssignee(canvasId, id);
          });
        }}
      />
    </span>
  );
}
