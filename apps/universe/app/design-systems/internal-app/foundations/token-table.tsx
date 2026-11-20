// A foundation's tokens as a framed reference table, like a component's anatomy: each token with a
// small sample, its utility, its value and what it's for. Static, so its text can be copied.
// Written out on the server, samples and all; the cells still follow their columns.

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@slash-universe/internal-app";
import type { ReactNode } from "react";

/** A value can be a node, like one that shows the light or dark theme's value. */
export type TokenRow = { id: string; name: string; utility?: string; value: ReactNode; use?: string; sample?: ReactNode };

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
