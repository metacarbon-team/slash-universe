"use client";

// Invite: an email and a role. The role travels in the Clerk invitation's
// metadata and lands on the person when they sign up. Someone who already has
// an account but no access gets the role straight away instead.

import { Plus } from "@phosphor-icons/react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogPopup,
  DialogTrigger,
  Field,
  Form,
  Input,
  Select,
  useToast,
} from "@slash-universe/internal-app";
import { useState, useTransition } from "react";
import { ROLE_NAMES, ROLES, type Role } from "@/lib/roles";
import { invite, type MemberActionResult } from "./actions";
import { aRole } from "./words";

/** What each role can do, under the role picker. */
const ROLE_HINTS: Record<Role, string> = {
  reviewer: "Opens canvases and comments on them.",
  builder: "Also builds canvases with Claude.",
  admin: "Also changes who has access, and their roles.",
};

const ROLE_ITEMS = ROLES.map((role) => ({ value: role, label: ROLE_NAMES[role] }));

export function InviteDialog() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role>("reviewer");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const submit = (values: Record<string, unknown>) =>
    startTransition(async () => {
      setErrors({});
      const email = String(values.email ?? "").trim();
      let result: MemberActionResult;
      try {
        result = await invite({ email, role });
      } catch {
        result = { ok: false, message: "Something went wrong. Try again." };
      }
      if (!result.ok) {
        if (result.field) setErrors({ [result.field]: result.message });
        else toast.add({ type: "danger", title: "Couldn't send the invite", description: result.message, timeout: 0, priority: "high" });
        return;
      }
      setOpen(false);
      toast.add({ title: result.restored ? `${result.restored} has access again, as ${aRole(role)}` : `Invited ${email} as ${aRole(role)}` });
    });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Each time it opens, it starts over.
        if (next) {
          setErrors({});
          setRole("reviewer");
        }
      }}
    >
      <DialogTrigger render={<Button variant="cta" icon={<Plus />}>Invite</Button>} />
      <DialogPopup title="Invite someone" description="They get an email with a link to sign up. Their role applies as soon as they do.">
        {/* The form holds the body and the actions, so the submit button is in it; `contents` keeps the card's layout. */}
        <Form className="contents" errors={errors} onFormSubmit={submit}>
          <DialogBody>
            <Field label="Email" name="email" error="Enter an email like name@slash.com">
              <Input name="email" type="email" required placeholder="name@company.com" autoComplete="off" />
            </Field>
            <Field label="Role" name="role" description={ROLE_HINTS[role]}>
              <Select name="role" items={ROLE_ITEMS} value={role} onValueChange={(next) => next && setRole(next)} />
            </Field>
          </DialogBody>
          <DialogActions>
            <DialogClose render={<Button variant="ghost">Cancel</Button>} />
            <Button type="submit" variant="cta" loading={pending}>
              Send invite
            </Button>
          </DialogActions>
        </Form>
      </DialogPopup>
    </Dialog>
  );
}
