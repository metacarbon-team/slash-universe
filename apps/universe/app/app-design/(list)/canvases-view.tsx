"use client";

// All canvases, after the Tables of records pattern: search and filters over the table (status,
// who it's assigned to, when it was created and changed), the latest change first, and pagination
// under it. Each row is a link to its canvas: a click opens it, and ⌘ or Ctrl and a click opens it
// in a new tab.
//
// The page reads the records and the role on the server and passes plain rows in.

import { Browser, MagnifyingGlass } from "@phosphor-icons/react";
import {
  Badge,
  Button,
  EmptyState,
  Filter,
  Input,
  LinkChips,
  PageHeader,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Timestamp,
  type FilterItem,
  type SortDescriptor,
} from "@slash-universe/internal-app";
import { useMemo, useState, type ReactNode } from "react";
import type { CanvasLink } from "@/db/schema";
import { CANVAS_STATUS, CANVAS_STATUS_VALUES, type CanvasStatus } from "@/lib/canvas-status";
import type { AssigneeOption } from "../[canvasId]/canvas-status";
import { AssigneeCell } from "./assignee-cell";

type Stamp = { at: number; iso: string };
type Person = { id: string; name: string; imageUrl: string | null };

export type CanvasRow = {
  id: string;
  title: string;
  /** The ticket it's for, like DES-865, from its Linear link. */
  ticket: string | null;
  description: string;
  status: CanvasStatus;
  assignee: Person | null;
  links: CanvasLink[];
  created: Stamp;
  updated: Stamp;
};

const PAGE_SIZE = 25;
const NO_ONE = "none";
const DAY = 24 * 60 * 60 * 1000;

const RANGES: FilterItem[] = [
  { value: "1", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

const STATUS_RANK: Record<CanvasStatus, number> = { in_progress: 0, in_review: 1, approved: 2 };

const canvases = (n: number) => `${n} ${n === 1 ? "canvas" : "canvases"}`;

/** In the range, counted back from now in days; no range lets every row through. */
const within = (at: number, days: string | null, now: number) => days === null || at >= now - Number(days) * DAY;

export function CanvasesView({
  rows,
  assignable,
  actions,
  empty,
}: {
  rows: CanvasRow[];
  /** Everyone a canvas can be assigned to, when the viewer may reassign from the list; null otherwise. */
  assignable: AssigneeOption[] | null;
  actions: ReactNode;
  empty: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<CanvasStatus[]>([]);
  const [assignees, setAssignees] = useState<string[]>([]);
  const [created, setCreated] = useState<string | null>(null);
  const [changed, setChanged] = useState<string | null>(null);
  const [sort, setSort] = useState<SortDescriptor>({ column: "updated", direction: "descending" });
  const [page, setPage] = useState(1);
  // When the page opened, so the ranges don't move while people look.
  const [now] = useState(() => Date.now());

  // Each status and person, with how many canvases have them.
  const statusItems = useMemo<FilterItem<CanvasStatus>[]>(
    () =>
      CANVAS_STATUS_VALUES.map((value) => ({
        value,
        label: CANVAS_STATUS[value].label,
        dot: CANVAS_STATUS[value].dot,
        meta: rows.filter((row) => row.status === value).length,
      })),
    [rows],
  );
  const assigneeItems = useMemo<FilterItem[]>(() => {
    const people = [...new Map(rows.flatMap((row) => (row.assignee ? [[row.assignee.id, row.assignee] as const] : []))).values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    return [
      ...people.map((person) => ({
        value: person.id,
        label: person.name,
        avatar: { name: person.name, src: person.imageUrl ?? undefined },
        meta: rows.filter((row) => row.assignee?.id === person.id).length,
      })),
      { value: NO_ONE, label: "Not assigned", meta: rows.filter((row) => !row.assignee).length },
    ];
  }, [rows]);

  // Filter, then sort, then slice out the page.
  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = rows.filter(
      (row) =>
        (statuses.length === 0 || statuses.includes(row.status)) &&
        (assignees.length === 0 || assignees.includes(row.assignee?.id ?? NO_ONE)) &&
        within(row.created.at, created, now) &&
        within(row.updated.at, changed, now) &&
        (row.title.toLowerCase().includes(q) || row.description.toLowerCase().includes(q) || (row.ticket ?? "").toLowerCase().includes(q)),
    );
    const value = (row: CanvasRow): number | string =>
      sort.column === "created"
        ? row.created.at
        : sort.column === "updated"
          ? row.updated.at
          : sort.column === "status"
            ? STATUS_RANK[row.status]
            : sort.column === "assignee"
              ? (row.assignee?.name.toLowerCase() ?? "￿")
              : row.title.toLowerCase();
    const up = [...found].sort((a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : a.title.localeCompare(b.title)));
    return sort.direction === "descending" ? up.reverse() : up;
  }, [rows, query, statuses, assignees, created, changed, now, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const shownPage = Math.min(page, pageCount);
  const pageRows = sorted.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE);
  const first = (shownPage - 1) * PAGE_SIZE + 1;
  const filtering = query !== "" || statuses.length > 0 || assignees.length > 0 || created !== null || changed !== null;

  // A new search or filter starts at the first page.
  const narrow = (change: () => void) => {
    change();
    setPage(1);
  };
  const clearFilters = () =>
    narrow(() => {
      setQuery("");
      setStatuses([]);
      setAssignees([]);
      setCreated(null);
      setChanged(null);
    });

  return (
    <>
      <PageHeader title="All canvases" count={rows.length} actions={actions}>
        {rows.length ? (
          <>
            <Input
              size="sm"
              icon={<MagnifyingGlass />}
              placeholder="Search canvases"
              aria-label="Search canvases"
              value={query}
              onValueChange={(value) => narrow(() => setQuery(value))}
              className="w-56"
            />
            <Filter label="Status" multiple items={statusItems} value={statuses} onValueChange={(value) => narrow(() => setStatuses(value))} />
            <Filter label="Assigned to" multiple items={assigneeItems} value={assignees} onValueChange={(value) => narrow(() => setAssignees(value))} />
            <Filter label="Created" items={RANGES} value={created} onValueChange={(value) => narrow(() => setCreated(value))} />
            <Filter label="Changed" items={RANGES} value={changed} onValueChange={(value) => narrow(() => setChanged(value))} />
            {filtering ? (
              <Button size="sm" variant="ghost" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </>
        ) : null}
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-auto">
        <Table
          aria-label="Canvases"
          sortDescriptor={sort}
          onSortChange={(next) => {
            setSort(next);
            setPage(1);
          }}
        >
          <TableHeader>
            {/* The title gives way first, but no narrower than this: past it, the panel scrolls sideways. */}
            <TableColumn id="title" isRowHeader allowsSorting truncate className="min-w-72">
              Canvas
            </TableColumn>
            <TableColumn id="status" allowsSorting nowrap>
              Status
            </TableColumn>
            <TableColumn id="links" nowrap>
              Links
            </TableColumn>
            <TableColumn id="assignee" allowsSorting nowrap>
              Assigned to
            </TableColumn>
            <TableColumn id="created" align="end" allowsSorting>
              Created
            </TableColumn>
            <TableColumn id="updated" align="end" allowsSorting>
              Changed
            </TableColumn>
          </TableHeader>
          <TableBody
            items={pageRows}
            renderEmptyState={() =>
              filtering ? (
                <EmptyState icon={<MagnifyingGlass />} title="No canvases match" description="Try another search, or clear the filters.">
                  <Button size="sm" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </EmptyState>
              ) : (
                empty
              )
            }
          >
            {(row) => (
              <TableRow id={row.id} href={`/app-design/${row.id}`}>
                <TableCell
                  avatar={{ icon: <Browser />, shape: "square" }}
                  caption={row.ticket}
                  description={row.description || null}
                  className="text-label-14-medium"
                >
                  {row.title}
                </TableCell>
                <TableCell>
                  <Badge dot={CANVAS_STATUS[row.status].dot}>{CANVAS_STATUS[row.status].label}</Badge>
                </TableCell>
                <TableCell>{row.links.length ? <LinkChips links={row.links} max={2} className="flex-nowrap" /> : <span className="text-tertiary">–</span>}</TableCell>
                {assignable ? (
                  <TableCell>
                    <AssigneeCell canvasId={row.id} assignee={row.assignee} people={assignable} />
                  </TableCell>
                ) : row.assignee ? (
                  <TableCell avatar={{ name: row.assignee.name, src: row.assignee.imageUrl ?? undefined }}>{row.assignee.name}</TableCell>
                ) : (
                  <TableCell className="text-tertiary">Not assigned</TableCell>
                )}
                <TableCell className="text-secondary">
                  <Timestamp date={row.created.iso} />
                </TableCell>
                <TableCell className="text-secondary">
                  <Timestamp date={row.updated.iso} />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* The rows showing, and the pages; just the count when they fit on one,
            and nothing when the empty state already says there are none. */}
        {sorted.length > 0 ? (
          <div className="px-4 pt-3 pb-4">
            <div className="flex h-control-md items-center justify-between gap-3">
              <span className="text-label-13 text-secondary tabular-nums">
                {pageCount > 1 ? `${first}–${first + pageRows.length - 1} of ${sorted.length}` : canvases(sorted.length)}
              </span>
              {pageCount > 1 ? <Pagination label="Canvases pages" page={shownPage} pageCount={pageCount} onPageChange={setPage} /> : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
