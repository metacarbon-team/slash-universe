"use client";

// The account box itself, in the browser: see account-menu.tsx. It checks the
// MCP status again every minute while the page is showing, and works out
// from the last request whether it still counts as active.

import { useClerk } from "@clerk/nextjs";
import { SignOut, Sparkle, Users } from "@phosphor-icons/react";
import { AccountBox, MenuItem, MenuSeparator } from "@slash-universe/internal-app";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { McpStatus } from "@/lib/mcp-status";
import type { Person } from "@/lib/people";
import { hasRole, ROLE_NAMES, type Role } from "@/lib/roles";
import { refreshMcpStatus } from "./account-actions";
import { ConnectMcpDialog } from "./connect-mcp";

const MINUTE = 60_000;
/** How recent a request must be for the status to show as active. */
const ACTIVE_FOR = 15 * MINUTE;

/** Which client called last and when, in a few words, like "Claude Code · 2h ago". */
function lastUsed(at: number, client: string | null, now: number) {
  const ago = Math.max(0, now - at);
  const when =
    ago < ACTIVE_FOR
      ? "now"
      : ago < 60 * MINUTE
        ? `${Math.floor(ago / MINUTE)}m ago`
        : ago < 24 * 60 * MINUTE
          ? `${Math.floor(ago / (60 * MINUTE))}h ago`
          : `${Math.floor(ago / (24 * 60 * MINUTE))}d ago`;
  return client ? `${client} · ${when}` : ago < ACTIVE_FOR ? "Active now" : `Used ${when}`;
}

export function AccountBoxMenu({
  person,
  role,
  mcp: initial,
}: {
  person: Pick<Person, "name" | "email" | "imageUrl">;
  role: Role;
  /** Null when it couldn't be read: the box then shows no status rather than a wrong one. */
  mcp: McpStatus | null;
}) {
  const { signOut } = useClerk();
  const router = useRouter();
  const [mcp, setMcp] = useState(initial);
  // The server's clock until the page is running, so both render the same thing.
  const [now, setNow] = useState(() => initial?.checkedAt ?? 0);
  useEffect(() => {
    const start = setTimeout(() => setNow(Date.now()));
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      setNow(Date.now());
      refreshMcpStatus().then(setMcp, () => {});
    };
    const timer = setInterval(tick, MINUTE);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  // Never seen: no tag, only Connect MCP in the menu.
  const seen = mcp?.lastSeen ?? null;
  const status = seen === null ? undefined : { label: "MCP", on: now - seen < ACTIVE_FOR };
  // The dialog sits outside the menu, so it stays open once the menu closes.
  // The endpoint is this origin's: a token only works on the origin it was issued for.
  const [connect, setConnect] = useState({ open: false, mcpUrl: "" });
  return (
    <>
      <AccountBox
        name={person.name}
        detail={person.email ?? undefined}
        src={person.imageUrl ?? undefined}
        status={status}
        summary={
          <dl className="grid grid-cols-[64px_1fr] gap-y-1 text-label-13">
            <dt className="text-tertiary">Role</dt>
            <dd>{ROLE_NAMES[role]}</dd>
          </dl>
        }
      >
        <MenuItem icon={<Sparkle />} meta={seen === null ? undefined : lastUsed(seen, mcp?.lastClient ?? null, now)} onClick={() => setConnect({ open: true, mcpUrl: `${window.location.origin}/mcp` })}>
          Connect MCP
        </MenuItem>
        {/* Only an Admin can open settings; the page checks the role again on the server. */}
        {role === "admin" ? (
          <MenuItem icon={<Users />} meta="Settings" onClick={() => router.push("/settings/members")}>
            Members
          </MenuItem>
        ) : null}
        <MenuSeparator />
        <MenuItem icon={<SignOut />} onClick={() => signOut({ redirectUrl: "/" })}>
          Sign out
        </MenuItem>
      </AccountBox>
      <ConnectMcpDialog
        mcpUrl={connect.mcpUrl}
        canCreate={hasRole(role, "builder")}
        open={connect.open}
        onOpenChange={(open) => setConnect((c) => ({ ...c, open }))}
      />
    </>
  );
}
