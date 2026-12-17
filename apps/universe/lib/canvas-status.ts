// Where a canvas's work stands, for the server and the browser alike: being built, waiting for a
// review, or approved. The database keeps the value (db/schema.ts canvas_status); the app shows the
// label, with a dot in the status's tone on a Badge.

export const CANVAS_STATUS_VALUES = ["in_progress", "in_review", "approved"] as const;
export type CanvasStatus = (typeof CANVAS_STATUS_VALUES)[number];

export const CANVAS_STATUS: Record<CanvasStatus, { label: string; dot: "info" | "warning" | "success" }> = {
  in_progress: { label: "In progress", dot: "info" },
  in_review: { label: "Waiting for review", dot: "warning" },
  approved: { label: "Approved", dot: "success" },
};
