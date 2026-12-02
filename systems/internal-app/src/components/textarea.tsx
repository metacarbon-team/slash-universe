"use client";

// Textarea: text that runs over more than one line, like a comment or a description. It grows
// with what's typed, up to a few lines, then scrolls. Put it in a Field for its label, or give it
// an aria-label when the surface around it already says what it's for.
//
//   <Field label="Description"><Textarea rows={3} /></Field>
//   <Textarea aria-label="Reply" placeholder="Reply" end={<IconButton … />} />

import { Field as Base } from "@base-ui/react/field";
import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { fieldFocus, fieldFrame } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";

export const textareaStyles = tv({
  slots: {
    frame: "flex w-full min-w-0 items-end gap-2 [&>svg]:size-icon-md [&>svg]:shrink-0 [&>svg]:text-tertiary",
    text: "min-w-0 flex-1 resize-none bg-transparent text-primary outline-none placeholder:text-tertiary disabled:text-disabled",
    end: "flex shrink-0 items-center",
  },
  variants: {
    variant: {
      // A field's frame: a border that darkens on hover, a focus ring, red when invalid.
      default: { frame: [fieldFrame, fieldFocus, "rounded-sm has-data-invalid:border-danger"] },
      // No frame: text typed straight onto a surface that already reads as the field, like a composer.
      bare: { frame: "" },
    },
    size: {
      sm: { frame: "min-h-control-sm", text: "max-h-30 text-body-13" },
      md: { frame: "min-h-control-md", text: "max-h-40 text-body-14" },
    },
  },
  compoundVariants: [
    { variant: "default", size: "sm", class: { frame: "py-1 pr-1 pl-2", text: "py-0.5" } },
    { variant: "default", size: "md", class: { frame: "py-1 pr-1 pl-2.5", text: "py-1" } },
  ],
  defaultVariants: { variant: "default", size: "md" },
});

export type TextareaProps = Omit<ComponentProps<"textarea">, "className" | "size"> &
  VariantProps<typeof textareaStyles> & {
    /** Something at the bottom end, like a send button. */
    end?: ReactNode;
    /** Marks the value as wrong. Inside a Field, use the Field's invalid instead. */
    invalid?: boolean;
    className?: string;
  };

export function Textarea({ variant, size, end, invalid, rows = 1, className, ref, onInput, ...props }: TextareaProps) {
  const own = useRef<HTMLTextAreaElement | null>(null);
  const s = textareaStyles({ variant, size });

  // Grows with its text: as tall as its lines, until max-h, then it scrolls.
  const fit = () => {
    const el = own.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  useLayoutEffect(fit, [props.value]);

  return (
    <div data-invalid={invalid || undefined} className={s.frame({ className })}>
      <Base.Control
        render={
          <textarea
            {...props}
            rows={rows}
            aria-invalid={invalid || undefined}
            ref={(el) => {
              own.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            onInput={(event) => {
              fit();
              onInput?.(event);
            }}
            className={cn(s.text())}
          />
        }
      />
      {end ? <span className={s.end()}>{end}</span> : null}
    </div>
  );
}
