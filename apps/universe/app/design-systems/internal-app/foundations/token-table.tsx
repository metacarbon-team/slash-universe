// A foundation's tokens as a framed reference table, like a component's anatomy: each token as a
// small sample and its utility, then its value and what it's for. Static, so its text can be copied.
// Written out on the server, samples and all; the cells still follow their columns.

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@slash-universe/internal-app";
import type { ReactNode } from "react";

/** A value can be a node, like one that shows the light or dark theme's value. */
export type TokenRow = { id: string; name: string; utility?: string; value: ReactNode; use?: string; sample?: ReactNode };

/** `highlightRows` lights up the row under the pointer, to follow a long row across its columns. */
export function TokenTable({ label, rows, highlightRows = false }: { label: string; rows: TokenRow[]; highlightRows?: boolean }) {
  return (
    // Bare: no frame, and no padding at its edges, so it lines up with the heading above it.
    <Table aria-label={label} bare highlightRows={highlightRows}>
      <TableHeader>
        <TableColumn isRowHeader nowrap>
          Token
        </TableColumn>
        {/* Values are mostly names, like gray.12 or 16 / 24, so they start-align like text; one line each. */}
        <TableColumn nowrap>Value</TableColumn>
        <TableColumn>Use</TableColumn>
      </TableHeader>
      <TableBody>
        {rows.map((t) => (
          <TableRow key={t.id} id={t.id}>
            {/* The token is what you type: its sample, then its utility. The name only stands in when there's none. */}
            <TableCell>
              <span className="flex items-center gap-3">
                {t.sample}
                <span className="text-mono-label-13">{t.utility ?? t.name}</span>
              </span>
            </TableCell>
            <TableCell className="text-mono-label-13 text-secondary">{t.value}</TableCell>
            <TableCell className="text-body-13 text-secondary">{t.use}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
