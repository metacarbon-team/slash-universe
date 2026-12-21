"use client";

// A canvas's links, in its header: where the work comes from, like its Linear issue, Notion spec or
// Loom walkthrough, as chips. A Builder and up adds one with the plus, and edits, copies or removes
// one from its chip's menu; edit and add open a dialog for that one link. Each change saves the whole
// list. Claude sets them with canvases_set_links.

import { useState, useTransition } from "react";
import { Copy, PencilSimple, Trash, Warning } from "@phosphor-icons/react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogPopup,
  DialogTray,
  Input,
  LinkChips,
  MenuItem,
  MenuSeparator,
} from "@slash-universe/internal-app";
import type { CanvasLink } from "@/db/schema";
import { saveLinks } from "./link-actions";

const MAX = 10;

/** Which link the dialog is on: a new one, or the one at this index. */
type Editing = { index: number | null } | null;

export function CanvasLinks({ canvasId, links, canEdit }: { canvasId: string; links: CanvasLink[]; canEdit: boolean }) {
  const [editing, setEditing] = useState<Editing>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Kept apart from save problems, so a copy neither clears nor shows up as one.
  const [copyProblem, setCopyProblem] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  if (!links.length && !canEdit) return null;

  const save = (next: CanvasLink[], after?: () => void) =>
    startSaving(async () => {
      const result = await saveLinks({ canvasId, links: next });
      if (result.ok) {
        setProblem(null);
        after?.();
      } else setProblem(result.problem);
    });

  return (
    <>
      <LinkChips
        links={links}
        onAdd={
          canEdit && links.length < MAX
            ? () => {
                setProblem(null);
                setEditing({ index: null });
              }
            : undefined
        }
        menu={
          canEdit
            ? (link, index) => (
                <>
                  <MenuItem
                    icon={<PencilSimple />}
                    // While a save runs, the list can still shift under an index.
                    disabled={saving}
                    onClick={() => {
                      setProblem(null);
                      setEditing({ index });
                    }}
                  >
                    Edit link
                  </MenuItem>
                  <MenuItem icon={<Copy />} onClick={() =>
                      navigator.clipboard.writeText(link.url).then(
                        () => setCopyProblem(null),
                        () => setCopyProblem("Couldn't copy the link. Your browser may not allow it here."),
                      )
                    }
                  >
                    Copy link
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={<Trash />} destructive disabled={saving} onClick={() => save(links.filter((_, i) => i !== index))}>
                    Remove
                  </MenuItem>
                </>
              )
            : undefined
        }
      />
      {problem && !editing ? <p className="pt-1.5 text-body-12 text-danger">{problem}</p> : null}
      {copyProblem ? <p className="pt-1.5 text-body-12 text-danger">{copyProblem}</p> : null}
      {editing ? (
        <LinkDialog
          key={editing.index ?? "new"}
          link={editing.index === null ? null : links[editing.index]}
          saving={saving}
          problem={problem}
          onClose={() => setEditing(null)}
          onSave={(link) => {
            const next = editing.index === null ? [...links, link] : links.map((l, i) => (i === editing.index ? link : l));
            save(next, () => setEditing(null));
          }}
        />
      ) : null}
    </>
  );
}

function LinkDialog({
  link,
  saving,
  problem,
  onClose,
  onSave,
}: {
  link: CanvasLink | null;
  saving: boolean;
  problem: string | null;
  onClose: () => void;
  onSave: (link: CanvasLink) => void;
}) {
  const [url, setUrl] = useState(link?.url ?? "");
  const [label, setLabel] = useState(link?.label ?? "");
  const submit = () => {
    if (!url.trim()) return;
    onSave({ url: url.trim(), ...(label.trim() ? { label: label.trim() } : {}) });
  };
  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogPopup
        title={link ? "Edit link" : "Add a link"}
        description="Where this work comes from, like its Linear issue, Notion spec or Loom walkthrough."
      >
        <DialogBody>
          <form
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <Input aria-label="Link" type="url" placeholder="https://linear.app/…" value={url} onValueChange={setUrl} autoFocus />
            <Input aria-label="Label, optional" placeholder="Label, optional" value={label} onValueChange={setLabel} />
            <button type="submit" hidden />
          </form>
        </DialogBody>
        <DialogActions>
          <DialogClose render={<Button variant="ghost">Cancel</Button>} />
          <Button variant="cta" onClick={submit} disabled={saving || !url.trim()}>
            {saving ? "Saving…" : link ? "Save link" : "Add link"}
          </Button>
        </DialogActions>
        {problem ? (
          <DialogTray tone="danger" icon={<Warning />} title="Couldn't save the link">
            {problem}
          </DialogTray>
        ) : null}
      </DialogPopup>
    </Dialog>
  );
}
