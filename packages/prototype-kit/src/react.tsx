// What screens use: links and navigation, the database and the mock API as hooks, and the role the
// step serves.

import { Component, useCallback, useEffect, useState, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import type { Db } from "./db";
import { session, type Location } from "./session";

function useSessionVersion() {
  return useSyncExternalStore(session.subscribe, session.getVersion, session.getVersion);
}

// ---- Router ----------------------------------------------------------------------

/** Goes to a path in the prototype, from anywhere: navigate("/requests/r1"). */
export function navigate(to: string, options?: { replace?: boolean }) {
  session.navigate(to, options);
}

export function useNavigate() {
  return navigate;
}

/** Where the person is: { path, pathname, params, query }. */
export function useRoute(): Location {
  useSessionVersion();
  return session.location();
}

/** The route's params: { id } for /requests/:id. */
export function useParams(): Record<string, string> {
  return useRoute().params;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string; replace?: boolean };

/** A link inside the prototype: <Link to="/requests/r1">Open</Link>. */
export function Link({ to, replace, onClick, children, ...rest }: LinkProps) {
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    navigate(to, { replace });
  };
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

// ---- Data ------------------------------------------------------------------------

/** The mock database; reading it re-renders the screen when it changes. */
export function useDb(): Db {
  useSessionVersion();
  return session.db;
}

/** The role the current step serves, like admin, or null. */
export function useViewAs(): string | null {
  useSessionVersion();
  return session.viewAs;
}

/**
 * A component's playground settings, by prop, as people set them on its spec page. The playground's
 * screen spreads them on the component: <Composer {...useControls<ComposerProps>()} />. Empty
 * anywhere else, so the component's own defaults apply. A `width` setting isn't in them: it sets the
 * slot the component fills.
 */
export function useControls<T extends object = Record<string, string | boolean>>(): Partial<T> {
  return useSyncExternalStore(session.subscribeControls, session.getControls, session.getControls) as Partial<T>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body: unknown,
  ) {
    super(message);
  }
}

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!response.ok) {
    const said = data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : "";
    throw new ApiError(response.status, said || response.statusText || `HTTP ${response.status}`, data);
  }
  return data as T;
}

/** The mock API as calls: await api.post("/api/requests/r1/approve"). Throws an ApiError when it fails. */
export const api = {
  get: <T = unknown>(url: string) => call<T>("GET", url),
  post: <T = unknown>(url: string, body?: unknown) => call<T>("POST", url, body),
  put: <T = unknown>(url: string, body?: unknown) => call<T>("PUT", url, body),
  patch: <T = unknown>(url: string, body?: unknown) => call<T>("PATCH", url, body),
  delete: <T = unknown>(url: string) => call<T>("DELETE", url),
};

type Query<T> = { data: T | undefined; error: ApiError | Error | null; loading: boolean; refetch: () => void };

/**
 * GETs a URL from the mock API, and again whenever the database changes, keeping the last data while
 * it does: const { data, loading, error } = useQuery("/api/requests"). Pass null to wait.
 */
export function useQuery<T = unknown>(url: string | null): Query<T> {
  const version = useSessionVersion();
  const [state, setState] = useState<{ data: T | undefined; error: Error | null; loading: boolean }>({ data: undefined, error: null, loading: url !== null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (url === null) return;
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    api.get<T>(url).then(
      (data) => live && setState({ data, error: null, loading: false }),
      (error: Error) => live && setState((s) => ({ ...s, error, loading: false })),
    );
    return () => {
      live = false;
    };
  }, [url, version, nonce]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, refetch };
}

// ---- Errors ----------------------------------------------------------------------

type BoundaryProps = { file: string | null; onError: (error: Error, file: string | null) => void; children?: ReactNode };

/** Catches a screen that throws while it renders, and shows what went wrong in its place. */
export class ScreenBoundary extends Component<BoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error, this.props.file);
  }

  componentDidUpdate(previous: BoundaryProps) {
    if (previous.file !== this.props.file && this.state.error) this.setState({ error: null });
  }

  render() {
    if (this.state.error) return <Problem title={`${this.props.file ?? "This screen"} failed to render`} detail={this.state.error.message} />;
    return this.props.children;
  }
}

/** A plain notice inside the frame, in the system's own type, for what didn't load or render. */
export function Problem({ title, detail }: { title: string; detail?: string }) {
  return (
    <div role="alert" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 8, maxWidth: 640 }}>
      <strong className="typography-body-semibold text-danger-normal-default">{title}</strong>
      {detail ? (
        <pre className="typography-caption-regular text-neutral-normal-default" style={{ margin: 0, whiteSpace: "pre-wrap" }}>
          {detail}
        </pre>
      ) : null}
    </div>
  );
}
