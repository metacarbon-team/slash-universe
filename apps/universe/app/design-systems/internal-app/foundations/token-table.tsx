"use client";

// A foundation's tokens as a framed reference table, like a component's anatomy: each token with a
// small sample, its utility, its value and what it's for. Static, so its text can be copied.
//
// A client module: Table reads its columns' align and row headers from its TableColumns, which it
// can only do when the table is written out on the client. The rows come from the server, samples
// already drawn.

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@slash-universe/internal-app";
import type { ReactNode } from "react";

export type TokenRow = { id: string; name: string; utility?: string; value: string; use?: string; sample?: ReactNode };

export function TokenTable({ label, rows }: { label: string; rows: TokenRow[] }) {
  return (
    <Table aria-label={label} frame>
      <TableHeader muted>
        <TableColumn isRowHeader nowrap>
          Token
        </TableColumn>
        <TableColumn nowrap>Utility</TableColumn>
        <TableColumn align="end">Value</TableColumn>
        <TableColumn>Use</TableColumn>
      </TableHeader>
      <TableBody>
        {rows.map((t) => (
          <TableRow key={t.id} id={t.id}>
            <TableCell>
              <span className="flex items-center gap-3">
                {t.sample}
                <span className="text-label-14-medium">{t.name}</span>
              </span>
            </TableCell>
            <TableCell className="text-mono-label-13">{t.utility}</TableCell>
            <TableCell className="text-mono-label-13 text-secondary">{t.value}</TableCell>
            <TableCell className="text-body-13 text-secondary">{t.use}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
