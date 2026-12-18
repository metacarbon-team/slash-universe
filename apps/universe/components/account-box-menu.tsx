"use client";

// The account box itself, in the browser: see account-menu.tsx. It checks the
// Claude status again every minute while the page is showing, and works out
// from the last request whether it still counts as active.

import { useClerk } from "@clerk/nextjs";
import { SignOut, Sparkle, Users } from "@phosphor-icons/react";
import { AccountBox, MenuItem, MenuSeparator } from "@slash-universe/internal-app";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ClaudeStatus } from "@/lib/claude-status";
import type { Person } from "@/lib/people";
import { hasRole, ROLE_NAMES, type Role } from "@/lib/roles";
import { refreshClaudeStatus } from "./account-actions";
import { ConnectClaudeDialog } from "./connect-claude";

const MINUTE = 60_000;
/** Mirrors ACTIVE_FOR in lib/claude-status.ts, which is server-only. */
const ACTIVE_FOR = 15 * MINUTE;

/** When Claude last called, in a few words. */
function lastUsed(at: number, now: number) {
  const ago = Math.max(0, now - at);
  if (ago < ACTIVE_FOR) return "Active now";
  if (ago < 60 * MINUTE) return `Used ${Math.floor(ago / MINUTE)}m ago`;
  if (ago < 24 * 60 * MINUTE) return `Used ${Math.floor(ago / (60 * MINUTE))}h ago`;
  return `Used ${Math.floor(ago / (24 * 60 * MINUTE))}d ago`;
}

export function AccountBoxMenu({
  person,
  role,
  claude: initial,
}: {
  person: Pick<Person, "name" | "email" | "imageUrl">;
  role: Role;
  /** Null when it couldn't be read: the box then shows no status rather than a wrong one. */
  claude: ClaudeStatus | null;
}) {
  const { signOut } = useClerk();
  const router = useRouter();
  const [claude, setClaude] = useState(initial);
  // The server's clock until the page is running, so both render the same thing.
  const [now, setNow] = useState(() => initial?.checkedAt ?? 0);
  useEffect(() => {
    const start = setTimeout(() => setNow(Date.now()));
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      setNow(Date.now());
      refreshClaudeStatus().then(setClaude, () => {});
    };
    const timer = setInterval(tick, MINUTE);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  // Never seen: no tag, only Connect Claude in the menu.
  const seen = claude?.lastSeen ?? null;
  const status = seen === null ? undefined : { label: "Claude", on: now - seen < ACTIVE_FOR };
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
        <MenuItem icon={<Sparkle />} meta={seen === null ? undefined : lastUsed(seen, now)} onClick={() => setConnect({ open: true, mcpUrl: `${window.location.origin}/mcp` })}>
          Connect Claude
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
      <ConnectClaudeDialog
        mcpUrl={connect.mcpUrl}
        canCreate={hasRole(role, "builder")}
        open={connect.open}
        onOpenChange={(open) => setConnect((c) => ({ ...c, open }))}
      />
    </>
  );
}
