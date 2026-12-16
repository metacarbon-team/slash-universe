"use client";

// A canvas's links, under its description: where the work comes from, like its Linear issue, Notion
// spec or Loom walkthrough, as chips. A Builder and up edits them in a dialog, the whole list at once;
// Claude sets them with canvases_set_links.

import { useState, useTransition } from "react";
import { LinkSimple, PencilSimple, Plus, Warning, X } from "@phosphor-icons/react";
import { Button, Dialog, DialogActions, DialogBody, DialogClose, DialogPopup, DialogTray, IconButton, Input, LinkChips } from "@slash-universe/internal-app";
import type { CanvasLink } from "@/db/schema";
import { saveLinks } from "./link-actions";

type Row = { key: number; url: string; label: string };

const MAX = 10;

export function CanvasLinks({ canvasId, links, canEdit }: { canvasId: string; links: CanvasLink[]; canEdit: boolean }) {
  if (!links.length && !canEdit) return null;
  return (
    <div className="flex items-start gap-1.5">
      <LinkChips links={links} className="min-w-0 flex-1" />
      {canEdit ? <LinksEditor canvasId={canvasId} links={links} /> : null}
    </div>
  );
}

function LinksEditor({ canvasId, links }: { canvasId: string; links: CanvasLink[] }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [next, setNext] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  // Opening starts from what's saved, with one empty row when there are none.
  const start = (isOpen: boolean) => {
    if (isOpen) {
      const from = links.length ? links : [{ url: "" }];
      setRows(from.map((l, i) => ({ key: i, url: l.url, label: l.label ?? "" })));
      setNext(from.length);
      setProblem(null);
    }
    setOpen(isOpen);
  };

  const change = (key: number, part: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...part } : r)));
  const add = () => {
    setRows((all) => [...all, { key: next, url: "", label: "" }]);
    setNext((n) => n + 1);
  };

  const save = () => {
    // Empty rows are left out; the rest go as they are, and the server says what's wrong.
    const list = rows.filter((r) => r.url.trim()).map((r) => ({ url: r.url.trim(), ...(r.label.trim() ? { label: r.label.trim() } : {}) }));
    startSaving(async () => {
      const result = await saveLinks({ canvasId, links: list });
      if (result.ok) setOpen(false);
      else setProblem(result.problem);
    });
  };

  return (
    <Dialog open={open} onOpenChange={start}>
      {links.length ? (
        <IconButton size="xs" variant="ghost" icon={<PencilSimple />} label="Edit links" onClick={() => start(true)} />
      ) : (
        <Button size="xs" variant="ghost" icon={<LinkSimple />} onClick={() => start(true)}>
          Add links
        </Button>
      )}
      <DialogPopup title="Links" description="Where this work comes from, like its Linear issue, Notion spec or Loom walkthrough. They show under the description, in this order.">
        <DialogBody className="flex flex-col gap-2">
          {rows.map((r, i) => (
            <div key={r.key} className="flex items-center gap-2">
              <Input
                aria-label={`Link ${i + 1}`}
                type="url"
                placeholder="https://linear.app/…"
                value={r.url}
                onValueChange={(url) => change(r.key, { url })}
                className="min-w-0 flex-[3]"
              />
              <Input aria-label={`Label for link ${i + 1}, optional`} placeholder="Label, optional" value={r.label} onValueChange={(label) => change(r.key, { label })} className="min-w-0 flex-[2]" />
              <IconButton variant="ghost" icon={<X />} label={`Remove link ${i + 1}`} onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))} />
            </div>
          ))}
          {rows.length < MAX ? (
            <Button variant="ghost" size="sm" icon={<Plus />} onClick={add} className="self-start">
              Add a link
            </Button>
          ) : null}
        </DialogBody>
        <DialogActions>
          <DialogClose render={<Button variant="ghost">Cancel</Button>} />
          <Button variant="cta" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save links"}
          </Button>
        </DialogActions>
        {problem ? (
          <DialogTray tone="danger" icon={<Warning />} title="Couldn't save the links">
            {problem}
          </DialogTray>
        ) : null}
      </DialogPopup>
    </Dialog>
  );
}
