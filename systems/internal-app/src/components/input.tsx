// Input: one line of text, like a name, a URL or a search. Put it in a Field
// for its label, hint and error.

import { Input as Base } from "@base-ui/react/input";
import type { ReactNode } from "react";
import { fieldFocus, fieldFrame, fieldSize } from "../lib/styles";
import { cn } from "../lib/tv";

export type InputProps = Omit<Base.Props, "className" | "size"> & {
  size?: keyof typeof fieldSize;
  /** An icon at the start, like a magnifying glass for search. */
  icon?: ReactNode;
  /** Something at the end: a shortcut hint, a unit, a clear button. */
  end?: ReactNode;
  /** Marks the value as wrong. Inside a Field, use the Field's invalid instead. */
  invalid?: boolean;
  className?: string;
};

export function Input({ size = "md", icon, end, invalid, className, ...props }: InputProps) {
  return (
    <div
      data-invalid={invalid || undefined}
      className={cn(
        fieldFrame,
        fieldSize[size],
        fieldFocus,
        "has-data-invalid:border-danger [&_svg]:size-icon-md [&_svg]:shrink-0 [&>svg]:text-tertiary",
        className,
      )}
    >
      {icon}
      <Base
        aria-invalid={invalid || undefined}
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-tertiary disabled:text-disabled"
        {...props}
      />
      {end}
    </div>
  );
}
