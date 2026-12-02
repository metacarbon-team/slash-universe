// The mock API, MSW-style: request handlers that answer the page's own fetch calls from the mock
// database. Nothing leaves the page: the frame allows no network at all, so a request no handler
// answers fails, and says which one.
//
//   export const handlers = [
//     http.get("/api/requests", ({ db }) => HttpResponse.json(db.requests.list())),
//     http.post("/api/requests/:id/approve", ({ db, params }) =>
//       HttpResponse.json(db.requests.update(params.id, { status: "approved" }))),
//   ]
//
// Later, MSW itself takes over these handlers, and screens don't change.

import type { Db } from "./db";

export type ResolverInfo = {
  request: Request;
  url: URL;
  params: Record<string, string>;
  db: Db;
  /** The role the step serves, like admin, or null. */
  viewAs: string | null;
};
export type Resolver = (info: ResolverInfo) => Response | unknown | Promise<Response | unknown>;
export type Handler = { kind: "handler"; method: string; path: string; match: (pathname: string) => Record<string, string> | null; resolver: Resolver };

/** /api/requests/:id to a matcher that returns { id } or null. A trailing * matches the rest. */
export function pathMatcher(path: string) {
  const names: string[] = [];
  const pattern = path
    .replace(/\/+$/, "")
    .split("/")
    .map((part) => {
      if (part.startsWith(":")) {
        names.push(part.slice(1));
        return "([^/]+)";
      }
      if (part === "*") {
        names.push("*");
        return "(.*)";
      }
      return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  const regex = new RegExp(`^${pattern || ""}/?$`);
  return (pathname: string) => {
    const found = regex.exec(pathname);
    if (!found) return null;
    return Object.fromEntries(names.map((name, i) => [name, decodeURIComponent(found[i + 1])]));
  };
}

function handler(method: string) {
  return (path: string, resolver: Resolver): Handler => {
    if (typeof path !== "string" || !path.startsWith("/")) throw new TypeError(`A handler's path starts with /, like /api/requests; got ${String(path)}.`);
    return { kind: "handler", method, path, match: pathMatcher(path), resolver };
  };
}

export const http = {
  get: handler("GET"),
  post: handler("POST"),
  put: handler("PUT"),
  patch: handler("PATCH"),
  delete: handler("DELETE"),
  all: handler("*"),
};

/** Responses for handlers, as in MSW. */
export const HttpResponse = {
  json(body: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(body), { ...init, headers: { "Content-Type": "application/json", ...(init?.headers as object) } });
  },
  text(body: string, init?: ResponseInit) {
    return new Response(body, { ...init, headers: { "Content-Type": "text/plain", ...(init?.headers as object) } });
  },
  /** A failure the screen should show, like HttpResponse.problem(422, "The receipt is missing."). */
  problem(status: number, message: string) {
    return HttpResponse.json({ error: message }, { status });
  },
};

/** Waits, to show a loading state: await delay(400). */
export function delay(ms = 300) {
  return new Promise<void>((done) => setTimeout(done, ms));
}

export function isHandler(value: unknown): value is Handler {
  return !!value && typeof value === "object" && (value as Handler).kind === "handler";
}

/** Where the page's relative URLs resolve: the frame's own document has no real address. */
export const API_ORIGIN = "https://prototype.local";

type Context = { handlers: Handler[]; db: () => Db; viewAs: () => string | null; onMiss: (method: string, path: string) => void };

/** Answers the page's fetch calls from the handlers. */
export function installFetch(context: Context) {
  const mocked = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const raw = input instanceof Request ? input.url : String(input);
    const url = new URL(raw, API_ORIGIN);
    const request = new Request(url, input instanceof Request ? input : init);
    if (url.origin !== API_ORIGIN) {
      context.onMiss(request.method, url.href);
      throw new TypeError(`Prototypes can't reach the network: ${request.method} ${url.href}. Answer it with a handler in mocks/.`);
    }
    for (const h of context.handlers) {
      if (h.method !== "*" && h.method !== request.method) continue;
      const params = h.match(url.pathname);
      if (!params) continue;
      const result = await h.resolver({ request, url, params, db: context.db(), viewAs: context.viewAs() });
      if (result instanceof Response) return result;
      if (result === undefined) continue; // fall through, as in MSW
      return HttpResponse.json(result);
    }
    context.onMiss(request.method, url.pathname);
    return HttpResponse.problem(404, `No handler for ${request.method} ${url.pathname}. Add one to mocks/.`);
  };
  Object.defineProperty(globalThis, "fetch", { value: mocked, configurable: true, writable: true });
}
