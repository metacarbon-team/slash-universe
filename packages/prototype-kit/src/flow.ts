// Flows: the steps a person takes, each a route at a scenario. The canvas shows a frame per step,
// and the Prototype's ▶ follows real clicks: a step counts as reached when its reachedWhen matches
// the database after a change.
//
//   export default flow("Approve a request", [
//     step("List", { route: "/action-center", scenario: pending, viewAs: "admin" }),
//     step("Detail", { route: "/action-center/r1", scenario: pending }),
//     step("Approved", { route: "/action-center", scenario: approved,
//       reachedWhen: (db) => db.requests.get("r1")?.status === "approved" }),
//   ])

import type { Db } from "./db";
import { seed, type Scenario } from "./scenario";

export type StepOptions = {
  /** Where the step starts, like /action-center or /requests/r1. */
  route: string;
  /** The database at this step. Without one, a step takes the step before it's. */
  scenario?: Scenario;
  /** The role the mock API serves, like admin or cardholder. Without one, the step before it's. */
  viewAs?: string;
  /** When a playing Prototype has reached this step. Checked after every change to the database. */
  reachedWhen?: (db: Db) => boolean;
  /** A stable key for the step's frame; the title in lowercase with dashes when left out. */
  key?: string;
  /** On a component's spec page: when it's in this state, or what changed, in a sentence. */
  note?: string;
};

export type Step = {
  key: string;
  title: string;
  route: string;
  scenario: Scenario;
  viewAs: string | null;
  reachedWhen: ((db: Db) => boolean) | null;
  note?: string;
};

export type Flow = { kind: "flow"; title: string; steps: Step[] };

/** Like "Ready to submit" to ready-to-submit. */
export function keyFor(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "step"
  );
}

type PendingStep = { title: string; options: StepOptions };

/** One step of a flow. */
export function step(title: string, options: StepOptions): PendingStep {
  if (!title || typeof title !== "string") throw new TypeError("step() takes a title first.");
  if (!options || typeof options.route !== "string" || !options.route.startsWith("/")) {
    throw new TypeError(`The step "${title}" needs a route that starts with /, like { route: "/action-center" }.`);
  }
  return { title, options };
}

/** A flow: a title and its steps, in order. Export it as the default of a flows/ file. */
export function flow(title: string, steps: PendingStep[]): Flow {
  if (!Array.isArray(steps) || !steps.length) throw new TypeError(`The flow "${title}" needs at least one step.`);
  const keys = new Set<string>();
  let scenario: Scenario = seed({}, "empty");
  let viewAs: string | null = null;
  const built = steps.map(({ title: stepTitle, options }) => {
    const key = options.key ?? keyFor(stepTitle);
    if (keys.has(key)) throw new TypeError(`The flow "${title}" has two steps with the key ${key}; give one a key of its own.`);
    keys.add(key);
    scenario = options.scenario ?? scenario;
    viewAs = options.viewAs ?? viewAs;
    return { key, title: stepTitle, route: options.route, scenario, viewAs, reachedWhen: options.reachedWhen ?? null, ...(options.note ? { note: options.note } : {}) };
  });
  return { kind: "flow", title, steps: built };
}

export function isFlow(value: unknown): value is Flow {
  return !!value && typeof value === "object" && (value as Flow).kind === "flow" && Array.isArray((value as Flow).steps);
}
