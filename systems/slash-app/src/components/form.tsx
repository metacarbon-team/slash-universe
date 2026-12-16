"use client";

// Form: the layout of a form's fields, like a bill's details or a payment's. Sections with a title,
// rows that put fields side by side, and the buttons at the end. The fields are Input.Roots, with a
// Select, a Textarea or a DatePicker in them; Form places them, and they keep their own label and state.
//
//   <Form.Root onSubmit={save}>
//     <Form.Section title="Bill details" action={<Badge>Draft</Badge>}>
//       <Form.Row>
//         <Input.Root><Input.Label required>Owner</Input.Label>…</Input.Root>
//         <Input.Root><Input.Label>Invoice number</Input.Label>…</Input.Root>
//       </Form.Row>
//       <Input.Root><Input.Label required action={<Button variant="ghost-neutral" size="sm">New vendor</Button>}>Vendor</Input.Label>…</Input.Root>
//     </Form.Section>
//     <Form.Actions>
//       <Button variant="solid-neutral">Save draft</Button>
//       <Button variant="solid-cta" type="submit">Continue</Button>
//     </Form.Actions>
//   </Form.Root>

import { useId, type ComponentPropsWithoutRef, type FormEvent, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const formStyles = tv({
  slots: {
    // 24px between sections; 16px between the fields in one.
    root: "flex w-full min-w-0 flex-col gap-6",
    section: "flex min-w-0 flex-col gap-4 disabled:cursor-not-allowed",
    header: "flex items-start justify-between gap-4",
    heading: "flex min-w-0 flex-col gap-1",
    title: "typography-title-medium text-neutral-prominent-default",
    description: "typography-body-regular text-neutral-normal-default",
    // Fields side by side, 16px apart, each as wide as the others. Labels line up across the row.
    row: "grid min-w-0 items-start gap-4",
    actions: "flex items-center gap-2",
  },
  variants: {
    columns: {
      1: { row: "grid-cols-1" },
      2: { row: "grid-cols-2" },
      3: { row: "grid-cols-3" },
      4: { row: "grid-cols-4" },
    },
    align: {
      end: { actions: "justify-end" },
      start: { actions: "justify-start" },
      between: { actions: "justify-between" },
    },
  },
  defaultVariants: { columns: 2, align: "end" },
});

export type FormRootProps = ComponentPropsWithoutRef<"form">;

/** The `<form>`. Its sections and actions stack 24px apart. The browser's own validation is off: show errors on the fields. */
function Root({ className, noValidate = true, onSubmit, ...props }: FormRootProps) {
  return (
    <form
      noValidate={noValidate}
      // A prototype has nowhere to post to: never leave the page.
      onSubmit={(e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit?.(e);
      }}
      className={formStyles().root({ className })}
      {...props}
    />
  );
}

export type FormSectionProps = Omit<ComponentPropsWithoutRef<"fieldset">, "title"> & {
  /** What the fields are about, in a word or two: Bill details. */
  title?: ReactNode;
  /** A line under the title, when the title needs it. */
  description?: ReactNode;
  /** At the right of the title, like a Badge with the draft's state, or a small button. */
  action?: ReactNode;
};

/** A group of fields under a title. A `<fieldset>`: `disabled` turns off every field in it. */
function Section({ title, description, action, className, children, ...props }: FormSectionProps) {
  const id = useId();
  const s = formStyles();
  const hasHeader = title != null || description != null || action != null;
  return (
    <fieldset aria-labelledby={title != null ? `${id}-title` : undefined} className={s.section({ className })} {...props}>
      {hasHeader ? (
        <div className={s.header()}>
          <div className={s.heading()}>
            {title != null ? (
              <h3 id={`${id}-title`} className={s.title()}>
                {title}
              </h3>
            ) : null}
            {description != null ? <p className={s.description()}>{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </fieldset>
  );
}

export type FormRowProps = ComponentPropsWithoutRef<"div"> & Pick<VariantProps<typeof formStyles>, "columns">;

/** Fields side by side, in equal columns: 2 by default. For other widths, set `grid-cols-[…]` in className. */
function Row({ columns, className, ...props }: FormRowProps) {
  return <div className={formStyles({ columns }).row({ className })} {...props} />;
}

export type FormActionsProps = ComponentPropsWithoutRef<"div"> & Pick<VariantProps<typeof formStyles>, "align">;

/** The form's buttons: at the end by default, the main one last. */
function Actions({ align, className, ...props }: FormActionsProps) {
  return <div className={formStyles({ align }).actions({ className })} {...props} />;
}

/** The form's layout, as compound parts. */
export const Form = { Root, Section, Row, Actions };
