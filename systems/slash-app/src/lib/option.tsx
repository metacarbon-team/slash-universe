// What Select's and Combobox's options can show besides their label: an icon before it, for what kind of
// thing each is, and a detail after it, like an account's balance. The field shows the picked option's too.

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { isValidElement, type ReactElement } from "react";
import { cn } from "./tv";
import { Counter } from "../components/counter";

/** An option: its value and label, and an icon and a detail if they help tell options apart. */
export type ListOption = {
  value: string;
  label: string;
  disabled?: boolean;
  /** A Phosphor icon before the label, by its component, `icon={User}`; or an element, like `<EntityIcon type="account" size="sm" />`. */
  icon?: OptionIconValue;
  /** A short figure after the label, like a balance: "$5,582,494.65". */
  detail?: string;
};

/** A Phosphor icon by its component, or an element drawn as it is, like an Entity icon. */
export type OptionIconValue = PhosphorIcon | ReactElement;

/** The option's icon, quiet beside its label; an element, like an Entity icon, keeps its own color. */
export function OptionIcon({ icon, className }: { icon?: OptionIconValue; className?: string }) {
  if (!icon) return null;
  if (isValidElement(icon)) return <span className={cn("flex shrink-0 items-center", className)}>{icon}</span>;
  const Icon = icon as PhosphorIcon;
  return <Icon aria-hidden className={cn("size-icons-md shrink-0 text-neutral-prominent-default", className)} />;
}

/** The option's detail, in a Counter, as Slash shows a virtual account's balance. */
export function OptionDetail({ detail, className }: { detail?: string; className?: string }) {
  if (!detail) return null;
  return <Counter className={cn("shrink-0", className)}>{detail}</Counter>;
}
