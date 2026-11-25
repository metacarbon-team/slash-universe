"use client";

// The canvases table. A client component only so TableBody can take the empty
// state as a function; the page reads the records and the role on the server
// and passes plain rows in.

import { Browser } from "@phosphor-icons/react";
import { Avatar, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@slash-universe/internal-app";
import Link from "next/link";
import type { ReactNode } from "react";

export type CanvasRow = {
  id: string;
  title: string;
  description: string;
  creator: { name: string; imageUrl: string | null };
  created: { iso: string; label: string };
  updated: { iso: string; label: string };
};

export function CanvasesTable({ rows, empty }: { rows: CanvasRow[]; empty: ReactNode }) {
  return (
    <Table aria-label="Canvases">
      <TableHeader>
        <TableColumn isRowHeader>Canvas</TableColumn>
        <TableColumn truncate>Description</TableColumn>
        <TableColumn nowrap>Created by</TableColumn>
        <TableColumn align="end">Created</TableColumn>
        <TableColumn align="end">Updated</TableColumn>
      </TableHeader>
      <TableBody renderEmptyState={() => empty}>
        {rows.map((row) => (
          <TableRow key={row.id} id={row.id}>
            <TableCell>
              <span className="flex items-center gap-2">
                <Avatar icon={<Browser />} shape="square" size="sm" />
                <Link href={`/app-design/${row.id}`} className="text-label-14-medium hover:underline">
                  {row.title}
                </Link>
              </span>
            </TableCell>
            <TableCell>{row.description}</TableCell>
            <TableCell>
              <span className="flex items-center gap-2">
                <Avatar name={row.creator.name} src={row.creator.imageUrl ?? undefined} size="sm" />
                {row.creator.name}
              </span>
            </TableCell>
            <TableCell>
              <time dateTime={row.created.iso}>{row.created.label}</time>
            </TableCell>
            <TableCell>
              <time dateTime={row.updated.iso}>{row.updated.label}</time>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
