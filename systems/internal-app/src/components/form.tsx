"use client";

// Form: a form whose fields show their own errors. When it's submitted it
// checks each field, shows what's wrong under it and moves focus to the first
// one; errors from a server come back through `errors`, keyed by field name.

import { Form as Base } from "@base-ui/react/form";
import { cn } from "../lib/tv";

export type FormValues = Base.Values;
export type FormProps<V extends FormValues = FormValues> = Omit<Base.Props<V>, "className"> & {
  className?: string;
};

export function Form<V extends FormValues = FormValues>({ className, ...props }: FormProps<V>) {
  return <Base<V> className={cn("flex min-w-0 flex-col gap-4", className)} {...props} />;
}
