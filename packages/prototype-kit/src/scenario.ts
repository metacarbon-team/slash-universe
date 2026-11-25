// Scenarios: named states of the mock database. Each builds on the one before it, from a seed, so
// the states of a flow stay consistent:
//
//   export const base = seed({ requests: [{ id: "r1", status: "pending", amount: 120 }] })
//   export const pending = scenario("requests.pending", base, (db) => { … })
//   export const approved = pending.then((db) => db.requests.update("r1", { status: "approved" }))
//
// Building one replays the chain into a fresh database, so every session starts from the same data.

import { createDb, type Db, type Tables } from "./db";

type Change = (db: Db) => void;

export class Scenario {
  constructor(
    /** Like requests.pending. Unnamed exports of mocks/ files are named for their file and export. */
    public name: string | undefined,
    readonly parent: Scenario | null,
    private readonly change: Change | null,
    private readonly seedData: Tables | null = null,
  ) {}

  /** A scenario that builds on this one. Not a promise: never await a scenario. */
  then(change: Change, name?: string): Scenario {
    if (typeof name === "function") throw new TypeError("A scenario isn't a promise, so it can't be awaited.");
    if (typeof change !== "function") throw new TypeError("then() takes a function that changes the database.");
    return new Scenario(name, this, change);
  }

  /** The chain from the seed to this one. */
  chain(): Scenario[] {
    const list: Scenario[] = [];
    for (let s: Scenario | null = this; s; s = s.parent) list.unshift(s);
    return list;
  }

  /** A fresh database in this state. */
  build(): Db {
    const chain = this.chain();
    const db = createDb(structuredClone(chain[0].seedData ?? {}));
    db.silently(() => {
      for (const s of chain) {
        try {
          s.change?.(db);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          throw new Error(`The scenario ${s.name ?? "(unnamed)"} failed: ${message}`);
        }
      }
    });
    return db;
  }
}

/** The data every scenario starts from: tables of rows, each with an id. */
export function seed(tables: Tables, name = "seed"): Scenario {
  return new Scenario(name, null, null, tables);
}

/**
 * A named state: scenario("requests.pending", base, (db) => { … }) builds on base;
 * scenario("empty", (db) => { … }) starts from an empty database.
 */
export function scenario(name: string, parent: Scenario | Change, change?: Change): Scenario {
  if (parent instanceof Scenario) return new Scenario(name, parent, change ?? null);
  if (typeof parent === "function") return new Scenario(name, seed({}), parent);
  throw new TypeError(`scenario("${name}", …) takes the scenario it builds on, then a function that changes the database.`);
}

export function isScenario(value: unknown): value is Scenario {
  return value instanceof Scenario;
}
