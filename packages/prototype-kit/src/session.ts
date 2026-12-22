// One session: the database, the role it serves, and where the person is. A frame runs one at a
// time. The router keeps its history in memory: the frame's document has no address of its own,
// and leaving it isn't possible.

import { createDb, type Db } from "./db";
import { pathMatcher } from "./http";
import { API_ORIGIN } from "./http";

export type Route = { pattern: string; file: string; match: (pathname: string) => Record<string, string> | null; component: unknown };

export type Location = { path: string; pathname: string; params: Record<string, string>; query: URLSearchParams };

type Guard = (to: string, from: string) => boolean;

export type ControlValues = Record<string, string | boolean>;

export class Session {
  db: Db = createDb();
  viewAs: string | null = null;
  path = "/";
  version = 0;
  routes: Route[] = [];
  /** The last page someone tried to open that no screen covers, and when. */
  uncovered: { path: string; at: number } | null = null;
  /** Returns false to stop a move, as a flow step's frame does when it would leave its screen. */
  guard: Guard | null = null;
  private listeners = new Set<() => void>();
  private unsubscribeDb: (() => void) | null = null;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = () => this.version;

  private emit() {
    this.version++;
    for (const listener of this.listeners) listener();
  }

  setDb(db: Db) {
    this.unsubscribeDb?.();
    this.db = db;
    this.unsubscribeDb = db.subscribe(() => this.emit());
    this.emit();
  }

  setViewAs(viewAs: string | null) {
    this.viewAs = viewAs;
    this.emit();
  }

  /**
   * A component's playground settings, by prop, as the spec page has them. They have listeners of
   * their own: a setting isn't data, so changing one doesn't ask the mock API again. `width` is
   * left out: it sets the slot, which the page does, and the component fills it.
   */
  controls: ControlValues = {};
  private controlListeners = new Set<() => void>();

  subscribeControls = (listener: () => void) => {
    this.controlListeners.add(listener);
    return () => {
      this.controlListeners.delete(listener);
    };
  };

  getControls = () => this.controls;

  setControls(values: ControlValues) {
    this.controls = Object.fromEntries(Object.entries(values).filter(([prop]) => prop !== "width"));
    for (const listener of this.controlListeners) listener();
  }

  /** Goes to a path in the prototype, like /requests/r1?tab=history. */
  navigate(to: string, { replace = false }: { replace?: boolean } = {}) {
    const next = normalize(to, this.path);
    if (next === this.path) return;
    if (this.guard && !this.guard(next, this.path)) return;
    // A link to a page the prototype has no screen for keeps the person where they are, and says so,
    // instead of leaving them on an error. Only from a screen: a step's own route, set at the start,
    // still goes, so a route nothing covers shows as the build error it is.
    const pathname = new URL(next, API_ORIGIN).pathname;
    if (!this.route(pathname) && this.route(new URL(this.path, API_ORIGIN).pathname)) {
      this.uncovered = { path: pathname, at: Date.now() };
      this.emit();
      return;
    }
    void replace; // one entry of history is all a frame keeps for now
    this.path = next;
    this.emit();
  }

  location(): Location {
    const url = new URL(this.path, API_ORIGIN);
    const route = this.route(url.pathname);
    return { path: this.path, pathname: url.pathname, params: route?.params ?? {}, query: url.searchParams };
  }

  route(pathname: string) {
    for (const route of this.routes) {
      const params = route.match(pathname);
      if (params) return { route, params };
    }
    return null;
  }

  setRoutes(routes: { pattern: string; file: string; component: unknown }[]) {
    this.routes = routes.map((r) => ({ ...r, match: pathMatcher(r.pattern) }));
  }
}

/** Resolves a link against where the person is: "r2" from /requests/r1 is /requests/r2. */
export function normalize(to: string, from: string) {
  const url = new URL(to, new URL(from, API_ORIGIN));
  return url.pathname + url.search + url.hash;
}

export const session = new Session();
