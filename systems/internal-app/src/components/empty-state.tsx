// EmptyState: what a list, table or panel shows when there's nothing in it,
// and what to do next.

import type { ReactNode } from "react";
import { cn } from "../lib/tv";
import { Avatar } from "./avatar";

export type EmptyStateProps = {
  /** An icon for the thing that's missing, shown in a tile. */
  icon?: ReactNode;
  /** What's empty, plainly: "No canvases yet". */
  title: ReactNode;
  /** Why, or what will fill it. One or two sentences. */
  description?: ReactNode;
  /** One or two buttons. */
  children?: ReactNode;
  className?: string;
};

export function EmptyState({ icon, title, description, children, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-4 px-6 py-12 text-center", className)}>
      {icon ? <Avatar icon={icon} shape="square" size="lg" /> : null}
      <div className="flex max-w-90 flex-col gap-1">
        <p className="text-label-14-medium text-primary">{title}</p>
        {description ? <p className="text-body-13 text-secondary">{description}</p> : null}
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </div>
  );
}
