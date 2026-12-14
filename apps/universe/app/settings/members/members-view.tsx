"use client";

// Members, after the Tables of records pattern: search and a role filter over
// the table, checkboxes to change or remove several people at once, a role and
// a More menu in each row, and pagination under it. Invitations nobody has
// accepted yet sit among the people, marked Invited, and can't be picked.
//
// The page reads Clerk on the server and passes plain rows in. Each change goes
// through a server action, shows at once, and says what happened in a toast,
// with Undo where it can be undone.

import { CaretDown, Copy, DotsThree, EnvelopeSimple, MagnifyingGlass, UserMinus, Users, X } from "@phosphor-icons/react";
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  DialogPopup,
  EmptyState,
  IconButton,
  Input,
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
  PageHeader,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  useToast,
  type Selection,
  type SortDescriptor,
} from "@slash-universe/internal-app";
import { useRouter } from "next/navigation";
import { useMemo, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { ROLE_NAMES, ROLES, type Role } from "@/lib/roles";
import { removeAccess, revokeInvitation, setRoles, type MemberActionResult } from "./actions";
import { InviteDialog } from "./invite-dialog";
import { aRole, names, people, roleWord } from "./words";

export type MemberRow = {
  kind: "member" | "invitation";
  /** A Clerk user id, or an invitation id. */
  id: string;
  /** The person's name; an invitation's email. */
  name: string;
  email: string | null;
  imageUrl: string | null;
  /** An invitation may carry no role, if it was sent from Clerk's dashboard. */
  role: Role | null;
  /** When a member was last active, or when an invitation was sent. */
  date: { at: number; iso: string; label: string } | null;
  /** The Admin looking at the page. */
  you: boolean;
};

type Change = { type: "roles"; roles: Map<string, Role> } | { type: "remove"; ids: Set<string> };

/**
 * With checkboxes, Table picks a row on any press inside it, and on Enter or Space, even when they
 * land on a control in one of its cells, like the role Select. This keeps them to the control. It
 * adds no box (`contents`). A gap in Table: take it out once TableCell does this itself.
 */
function CellControl({ children }: { children: ReactNode }) {
  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
  return (
    <div
      className="contents"
      onPointerDown={stop}
      onClick={stop}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") stop(event);
      }}
    >
      {children}
    </div>
  );
}

const PAGE_SIZE = 25;
const ROLE_ITEMS = ROLES.map((role) => ({ value: role, label: ROLE_NAMES[role] }));
const ROLE_FILTERS = [{ value: "all", label: "All roles" }, ...ROLE_ITEMS];
const LAST_ADMIN = "Slash Universe needs an Admin. Make someone else an Admin first.";

export function MembersView({ rows }: { rows: MemberRow[] }) {
  const toast = useToast();
  const router = useRouter();
  const [, startTransition] = useTransition();
  // Rows as they'll be once the changes in flight land. The server's rows replace them when they do.
  const [current, apply] = useOptimistic(rows, (state: MemberRow[], change: Change) =>
    change.type === "remove"
      ? state.filter((row) => !change.ids.has(row.id))
      : state.map((row) => (change.roles.has(row.id) ? { ...row, role: change.roles.get(row.id)! } : row)),
  );

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortDescriptor>({ column: "name", direction: "ascending" });
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<Selection>(new Set());
  const [removal, setRemoval] = useState<{ open: boolean; rows: MemberRow[] }>({ open: false, rows: [] });

  const members = current.filter((row) => row.kind === "member");
  const admins = members.filter((row) => row.role === "admin");
  const invitationIds = current.filter((row) => row.kind === "invitation").map((row) => row.id);

  // Filter, then sort, then slice out the page.
  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = current.filter(
      (row) => (roleFilter === "all" || row.role === roleFilter) && (row.name.toLowerCase().includes(q) || !!row.email?.toLowerCase().includes(q)),
    );
    // Invitations have no activity, so they go after everyone who has been active.
    const value = (row: MemberRow): number | string =>
      sort.column === "role" ? (row.role ? ROLES.indexOf(row.role) : -1) : sort.column === "date" ? (row.kind === "member" ? (row.date?.at ?? 0) : -1) : row.name.toLowerCase();
    const byName = (a: MemberRow, b: MemberRow) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    const up = [...found].sort((a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : byName(a, b)));
    return sort.direction === "descending" ? up.reverse() : up;
  }, [current, query, roleFilter, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const shownPage = Math.min(page, pageCount);
  const pageRows = sorted.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE);
  // "all" is every row the table shows that can be picked: this page's members.
  const pickedRows =
    picked === "all" ? pageRows.filter((row) => row.kind === "member") : members.filter((row) => (picked as Set<string>).has(row.id));
  const filtering = query !== "" || roleFilter !== "all";

  // A new search or filter starts at the first page, with nothing picked.
  const narrow = (change: () => void) => {
    change();
    setPage(1);
    setPicked(new Set());
  };
  const clearFilters = () => narrow(() => (setQuery(""), setRoleFilter("all")));

  /** Runs an action with its change shown at once. A refusal stays in a toast until it's dismissed. */
  const run = (change: Change | null, action: () => Promise<MemberActionResult>, failed: string, done: (result: MemberActionResult & { ok: true }) => void) =>
    startTransition(async () => {
      if (change) apply(change);
      let result: MemberActionResult;
      try {
        result = await action();
      } catch {
        result = { ok: false, message: "Something went wrong. Try again." };
      }
      if (!result.ok) {
        toast.add({ type: "danger", title: failed, description: result.message, timeout: 0, priority: "high" });
        return;
      }
      done(result);
      // An Admin who took their own role away can't stay here.
      if (result.left) router.replace("/app-design");
    });

  /** A toast that says what happened, with Undo. Undo closes it, so it can't run twice. */
  const undoable = (title: string, undo: () => void) => {
    const id = toast.add({
      title,
      actionProps: {
        children: "Undo",
        onClick: () => {
          toast.close(id);
          undo();
        },
      },
    });
  };

  /** How many Admins there'd be once `next` happened: each person's new role, or null for no access. */
  const adminsAfter = (next: Map<string, Role | null>) => members.filter((row) => (next.has(row.id) ? next.get(row.id) : row.role) === "admin").length;

  const changeRoles = (targets: MemberRow[], role: Role) => {
    const changing = targets.filter((row) => row.role !== role);
    if (!changing.length) return;
    const next = new Map(changing.map((row) => [row.id, role]));
    if (adminsAfter(next) === 0) {
      toast.add({ type: "danger", title: "Couldn't change the role", description: LAST_ADMIN, timeout: 0, priority: "high" });
      return;
    }
    const before = changing.map((row) => ({ userId: row.id, role: row.role! }));
    setPicked(new Set());
    run({ type: "roles", roles: next }, () => setRoles(changing.map((row) => ({ userId: row.id, role }))), "Couldn't change the role", () =>
      undoable(
        changing.length === 1 ? `${changing[0].name} is now ${aRole(role)}` : `${people(changing.length)} are now ${roleWord(role)}s`,
        () => undoRoles(before, changing),
      ),
    );
  };

  const undoRoles = (before: { userId: string; role: Role }[], targets: MemberRow[]) =>
    run({ type: "roles", roles: new Map(before.map((b) => [b.userId, b.role])) }, () => setRoles(before), "Couldn't undo the change", () =>
      toast.add({ title: targets.length === 1 ? `${targets[0].name} is ${aRole(before[0].role)} again` : `${people(targets.length)} have their roles back` }),
    );

  const askRemove = (targets: MemberRow[]) => {
    if (adminsAfter(new Map(targets.map((row) => [row.id, null]))) === 0) {
      toast.add({ type: "danger", title: "Couldn't remove access", description: LAST_ADMIN, timeout: 0, priority: "high" });
      return;
    }
    setRemoval({ open: true, rows: targets });
  };

  const remove = () => {
    const targets = removal.rows;
    const before = targets.map((row) => ({ userId: row.id, role: row.role! }));
    setRemoval((r) => ({ ...r, open: false }));
    setPicked(new Set());
    run({ type: "remove", ids: new Set(targets.map((row) => row.id)) }, () => removeAccess(targets.map((row) => row.id)), "Couldn't remove access", () =>
      undoable(targets.length === 1 ? `Removed ${targets[0].name}'s access` : `Removed access for ${people(targets.length)}`, () =>
        run(null, () => setRoles(before), "Couldn't undo the change", () =>
          toast.add({ title: targets.length === 1 ? `${targets[0].name} has access again` : `${people(targets.length)} have access again` }),
        ),
      ),
    );
  };

  const revoke = (row: MemberRow) =>
    run({ type: "remove", ids: new Set([row.id]) }, () => revokeInvitation(row.id), "Couldn't revoke the invitation", () =>
      toast.add({ title: `Revoked the invitation to ${row.name}` }),
    );

  const copyEmail = (email: string) =>
    navigator.clipboard.writeText(email).then(
      () => toast.add({ title: "Email copied" }),
      () => toast.add({ type: "danger", title: "Couldn't copy the email", description: email }),
    );

  const first = (shownPage - 1) * PAGE_SIZE + 1;
  const removing = removal.rows;
  return (
    <>
      <PageHeader title="Members" count={members.length} actions={<InviteDialog />}>
        {/* The toolbar, or the picked people's count and actions in its place, so the table doesn't move. */}
        {pickedRows.length ? (
          <div className="flex h-control-sm flex-1 items-center gap-2">
            <span className="text-label-13-medium tabular-nums">{pickedRows.length} selected</span>
            <Menu>
              <MenuTrigger render={<Button size="sm" iconEnd={<CaretDown />}>Change role</Button>} />
              <MenuPopup className="w-48">
                {ROLE_ITEMS.map((item) => (
                  <MenuItem key={item.value} onClick={() => changeRoles(pickedRows, item.value)}>
                    {item.label}
                  </MenuItem>
                ))}
              </MenuPopup>
            </Menu>
            <Button size="sm" variant="danger" icon={<UserMinus />} onClick={() => askRemove(pickedRows)}>
              Remove access
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPicked(new Set())} className="ml-auto">
              Clear
            </Button>
          </div>
        ) : (
          <div className="flex h-control-sm flex-1 items-center gap-2">
            <Input
              size="sm"
              icon={<MagnifyingGlass />}
              placeholder="Search people"
              aria-label="Search people"
              value={query}
              onValueChange={(value) => narrow(() => setQuery(value))}
              className="w-56"
            />
            <Select
              size="sm"
              aria-label="Role"
              items={ROLE_FILTERS}
              value={roleFilter}
              onValueChange={(value) => narrow(() => setRoleFilter(value ?? "all"))}
              className="w-36"
            />
            {filtering ? (
              <Button size="sm" variant="ghost" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        )}
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-auto">
        <Table
          aria-label="Members"
          selectionMode="multiple"
          selectedKeys={picked}
          onSelectionChange={setPicked}
          // Invitations show among the people, but there's nothing to do with several at once.
          disabledKeys={invitationIds}
          disabledBehavior="selection"
          sortDescriptor={sort}
          onSortChange={(next) => {
            setSort(next);
            setPage(1);
          }}
        >
          <TableHeader>
            <TableColumn id="name" isRowHeader allowsSorting>
              Member
            </TableColumn>
            <TableColumn id="role" allowsSorting className="w-40">
              Role
            </TableColumn>
            <TableColumn id="date" align="end" allowsSorting>
              Last active
            </TableColumn>
            <TableColumn id="actions" align="end" className="w-14">
              <span className="sr-only">Actions</span>
            </TableColumn>
          </TableHeader>
          <TableBody
            items={pageRows}
            // Each row's menu and role depend on the others, like whether it's the only Admin.
            dependencies={[current]}
            renderEmptyState={() =>
              filtering ? (
                <EmptyState icon={<MagnifyingGlass />} title="No one matches" description="Try another search, or clear the filters.">
                  <Button size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </EmptyState>
              ) : (
                <EmptyState icon={<Users />} title="No members yet" description="Invite people by email. They show up here as soon as they're invited." />
              )
            }
          >
            {(row) => {
              const invited = row.kind === "invitation";
              // The only Admin keeps their role: there'd be no one left to manage members.
              const onlyAdmin = row.role === "admin" && admins.length === 1;
              return (
                <TableRow id={row.id}>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      {invited ? <Avatar name={row.name} icon={<EnvelopeSimple />} /> : <Avatar name={row.name} src={row.imageUrl ?? undefined} />}
                      <span className="flex min-w-0 flex-col">
                        <span className="flex items-center gap-2">
                          <span className="text-label-14-medium">{row.name}</span>
                          {row.you ? <span className="text-label-12 text-tertiary">You</span> : null}
                          {invited ? <Badge size="sm">Invited</Badge> : null}
                        </span>
                        {!invited && row.email ? <span className="text-label-12 text-secondary">{row.email}</span> : null}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <CellControl>
                      <Select
                        size="sm"
                        aria-label={`Role for ${row.name}`}
                        items={ROLE_ITEMS}
                        value={row.role}
                        placeholder="No role"
                        disabled={invited || onlyAdmin}
                        onValueChange={(role) => role && changeRoles([row], role)}
                        className="w-32"
                      />
                    </CellControl>
                  </TableCell>
                  <TableCell className={row.date && !invited ? "text-secondary" : "text-tertiary"}>
                    {row.date ? (
                      <time dateTime={row.date.iso}>{invited ? `Invited ${row.date.label}` : row.date.label}</time>
                    ) : (
                      "Never"
                    )}
                  </TableCell>
                  <TableCell>
                    <CellControl>
                      <Menu>
                        <MenuTrigger render={<IconButton icon={<DotsThree />} label={`More for ${row.name}`} size="sm" />} />
                        <MenuPopup align="end" className="w-56">
                          {row.email ? (
                            <>
                              <MenuItem icon={<Copy />} onClick={() => copyEmail(row.email!)}>
                                Copy email
                              </MenuItem>
                              <MenuSeparator />
                            </>
                          ) : null}
                          {invited ? (
                            <MenuItem icon={<X />} destructive onClick={() => revoke(row)}>
                              Revoke invitation
                            </MenuItem>
                          ) : (
                            <MenuItem
                              icon={<UserMinus />}
                              destructive
                              disabled={onlyAdmin}
                              meta={onlyAdmin ? "Only admin" : undefined}
                              onClick={() => askRemove([row])}
                            >
                              Remove access
                            </MenuItem>
                          )}
                        </MenuPopup>
                      </Menu>
                    </CellControl>
                  </TableCell>
                </TableRow>
              );
            }}
          </TableBody>
        </Table>

        {/* The rows showing, and the pages; just the count when they fit on one,
            and nothing when the empty state already says no one is here. */}
        {sorted.length > 0 ? (
          <div className="px-4 pt-3 pb-4">
            <div className="flex h-control-md items-center justify-between gap-3">
              <span className="text-label-13 text-secondary tabular-nums">
                {pageCount > 1 ? `${first}–${first + pageRows.length - 1} of ${sorted.length}` : people(sorted.length)}
              </span>
              {pageCount > 1 ? (
                <Pagination
                  label="Members pages"
                  page={shownPage}
                  pageCount={pageCount}
                  onPageChange={(next) => {
                    setPage(next);
                    setPicked(new Set());
                  }}
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <Dialog alert open={removal.open} onOpenChange={(open) => setRemoval((r) => ({ ...r, open }))}>
        <DialogPopup
          title={removing.length === 1 ? `Remove ${removing[0].name}'s access?` : `Remove access for ${people(removing.length)}?`}
          description={
            removing.length === 1 && removing[0].you
              ? "You're signed out at once, and can't open Slash Universe again until another Admin invites you."
              : `${names(removing.map((row) => row.name))} ${removing.length === 1 ? "is" : "are"} signed out at once, and can't open Slash Universe again until an Admin invites them back.`
          }
        >
          <DialogActions>
            <DialogClose render={<Button variant="ghost">Cancel</Button>} />
            <Button variant="danger-bold" onClick={remove}>
              Remove access
            </Button>
          </DialogActions>
        </DialogPopup>
      </Dialog>
    </>
  );
}
