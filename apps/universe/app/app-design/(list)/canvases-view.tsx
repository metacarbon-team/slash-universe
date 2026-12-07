"use client";

// All canvases, after the Tables of records pattern: search and a creator
// filter over the table, the latest change first, and pagination under it.
// Each row is a link to its canvas: a click opens it, and ⌘ or Ctrl and a click
// opens it in a new tab.
//
// The page reads the records and the role on the server and passes plain rows in.

import { Browser, MagnifyingGlass } from "@phosphor-icons/react";
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  type SelectItem,
  type SortDescriptor,
} from "@slash-universe/internal-app";
import { useMemo, useState, type ReactNode } from "react";

type Stamp = { at: number; iso: string; label: string };

export type CanvasRow = {
  id: string;
  title: string;
  description: string;
  creator: { id: string; name: string; imageUrl: string | null };
  created: Stamp;
  updated: Stamp;
};

const PAGE_SIZE = 25;
const ANYONE = "all";

const canvases = (n: number) => `${n} ${n === 1 ? "canvas" : "canvases"}`;

export function CanvasesView({ rows, actions, empty }: { rows: CanvasRow[]; actions: ReactNode; empty: ReactNode }) {
  const [query, setQuery] = useState("");
  const [creator, setCreator] = useState(ANYONE);
  const [sort, setSort] = useState<SortDescriptor>({ column: "updated", direction: "descending" });
  const [page, setPage] = useState(1);

  // Everyone who has started a canvas, by name.
  const creators = useMemo<SelectItem[]>(() => {
    const people = [...new Map(rows.map((row) => [row.creator.id, row.creator])).values()].sort((a, b) => a.name.localeCompare(b.name));
    return [
      { value: ANYONE, label: "All creators" },
      ...people.map((person) => ({ value: person.id, label: person.name, avatar: { name: person.name, src: person.imageUrl ?? undefined } })),
    ];
  }, [rows]);

  // Filter, then sort, then slice out the page.
  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = rows.filter(
      (row) => (creator === ANYONE || row.creator.id === creator) && (row.title.toLowerCase().includes(q) || row.description.toLowerCase().includes(q)),
    );
    const value = (row: CanvasRow): number | string =>
      sort.column === "created" ? row.created.at : sort.column === "updated" ? row.updated.at : row.title.toLowerCase();
    const up = [...found].sort((a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : a.title.localeCompare(b.title)));
    return sort.direction === "descending" ? up.reverse() : up;
  }, [rows, query, creator, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const shownPage = Math.min(page, pageCount);
  const pageRows = sorted.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE);
  const first = (shownPage - 1) * PAGE_SIZE + 1;
  const filtering = query !== "" || creator !== ANYONE;

  // A new search or filter starts at the first page.
  const narrow = (change: () => void) => {
    change();
    setPage(1);
  };
  const clearFilters = () => narrow(() => (setQuery(""), setCreator(ANYONE)));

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
            <Select
              size="sm"
              aria-label="Created by"
              items={creators}
              value={creator}
              onValueChange={(value) => narrow(() => setCreator(value ?? ANYONE))}
              className="w-44"
            />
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
            <TableColumn id="title" isRowHeader allowsSorting>
              Canvas
            </TableColumn>
            <TableColumn id="description" truncate>
              Description
            </TableColumn>
            <TableColumn id="creator" nowrap>
              Created by
            </TableColumn>
            <TableColumn id="created" align="end" allowsSorting>
              Created
            </TableColumn>
            <TableColumn id="updated" align="end" allowsSorting>
              Updated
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
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar icon={<Browser />} shape="square" size="sm" />
                    <span className="text-label-14-medium">{row.title}</span>
                  </span>
                </TableCell>
                <TableCell className="text-secondary">{row.description}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <Avatar name={row.creator.name} src={row.creator.imageUrl ?? undefined} size="sm" />
                    {row.creator.name}
                  </span>
                </TableCell>
                <TableCell className="text-secondary">
                  <time dateTime={row.created.iso}>{row.created.label}</time>
                </TableCell>
                <TableCell className="text-secondary">
                  <time dateTime={row.updated.iso}>{row.updated.label}</time>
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
