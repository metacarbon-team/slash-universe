// The mock database: named tables of rows, each row with an id. One per session: a Prototype that
// plays, or a frame that wakes, builds its own from a scenario, and every change after that stays
// in it. Screens read it through handlers (fetch) or useDb(); a change re-renders what reads it.

import { id as seededId } from "./clock";

export type Row = { id: string; [field: string]: unknown };
export type Tables = Record<string, Row[]>;
type Where<T> = Partial<T> | ((row: T) => boolean);

function matches<T extends Row>(row: T, where?: Where<T>) {
  if (!where) return true;
  if (typeof where === "function") return where(row);
  return Object.entries(where).every(([k, v]) => row[k] === v);
}

function frozen<T extends Row>(row: T): T {
  return Object.freeze({ ...row });
}

/** One table. Rows come back frozen: change them with update(), never in place. */
export class Table<T extends Row = Row> {
  constructor(
    private readonly store: MockDb,
    readonly name: string,
  ) {}

  private get rows(): T[] {
    return (this.store.data[this.name] ??= []) as T[];
  }

  /** Every row, or those that match: list({ status: "open" }) or list((r) => r.amount > 100). */
  list(where?: Where<T>): T[] {
    return this.rows.filter((row) => matches(row, where));
  }

  /** The row with this id, or undefined. */
  get(id: string): T | undefined {
    return this.rows.find((row) => row.id === id);
  }

  /** The first row that matches, or undefined. */
  find(where: Where<T>): T | undefined {
    return this.rows.find((row) => matches(row, where));
  }

  count(where?: Where<T>): number {
    return this.list(where).length;
  }

  /** Adds a row; without an id it gets a seeded one, like requests_new_1. */
  insert(row: Omit<T, "id"> & { id?: string }): T {
    const added = frozen({ ...row, id: row.id ?? seededId(`${this.name}_new`) } as T);
    if (this.get(added.id)) throw new Error(`${this.name} already has a row with the id ${added.id}.`);
    this.rows.push(added);
    this.store.changed();
    return added;
  }

  /** Changes a row's fields: update("doordash", { receipt: null }) or update(id, (row) => ({ … })). */
  update(id: string, patch: Partial<T> | ((row: T) => Partial<T>)): T {
    const index = this.rows.findIndex((row) => row.id === id);
    if (index < 0) throw new Error(`${this.name} has no row with the id ${id}.`);
    const current = this.rows[index];
    const next = frozen({ ...current, ...(typeof patch === "function" ? patch(current) : patch), id } as T);
    this.rows[index] = next;
    this.store.changed();
    return next;
  }

  /** Adds the row, or changes it if its id is there. */
  upsert(row: T): T {
    return this.get(row.id) ? this.update(row.id, row) : this.insert(row);
  }

  /** Removes a row. Returns whether it was there. */
  remove(id: string): boolean {
    const index = this.rows.findIndex((row) => row.id === id);
    if (index < 0) return false;
    this.rows.splice(index, 1);
    this.store.changed();
    return true;
  }
}

/** The database itself. Use it as db.requests, db.transactions…: any name is a table. */
export class MockDb {
  data: Tables;
  version = 0;
  private listeners = new Set<() => void>();
  private tables = new Map<string, Table>();
  private quiet = 0;

  constructor(data: Tables = {}) {
    this.data = Object.fromEntries(Object.entries(data).map(([name, rows]) => [name, rows.map((row) => frozen(row))]));
  }

  table<T extends Row = Row>(name: string): Table<T> {
    let table = this.tables.get(name);
    if (!table) {
      table = new Table(this, name);
      this.tables.set(name, table);
    }
    return table as Table<T>;
  }

  /** Every table's rows, as plain data. */
  snapshot(): Tables {
    return JSON.parse(JSON.stringify(this.data));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  changed() {
    this.version++;
    if (this.quiet) return;
    for (const listener of this.listeners) listener();
  }

  /** Runs changes without telling anyone, as a scenario does while it builds. */
  silently(work: () => void) {
    this.quiet++;
    try {
      work();
    } finally {
      this.quiet--;
    }
  }
}

/** The database as screens and scenarios see it: db.requests is the requests table. */
export type Db = MockDb & { [table: string]: Table };

const RESERVED = new Set(["data", "version", "table", "snapshot", "subscribe", "changed", "silently", "then", "toJSON"]);

export function asDb(store: MockDb): Db {
  return new Proxy(store, {
    get(target, key, receiver) {
      if (typeof key === "symbol" || RESERVED.has(key) || key in target) return Reflect.get(target, key, receiver);
      return target.table(key);
    },
  }) as Db;
}

export function createDb(data: Tables = {}): Db {
  return asDb(new MockDb(data));
}
