"use client";

// Button: Slash's button. A variant (solid, ghost or link, in a family) and a size; icons go in
// as Button.Icon, which takes its size from the button through context.
//
//   <Button variant="solid-cta" size="md">
//     <Button.Icon icon={Check} />
//     Approve
//   </Button>
//
// An onClick that returns a promise shows the spinner until it settles, so an action can't run twice.

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, forwardRef, useContext, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { focusRing } from "../lib/styles";
import { cn, tv, type VariantProps } from "../lib/tv";
import { Spinner } from "./spinner";

export const buttonStyles = tv({
  base: [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap select-none",
    "transition-all duration-100 ease-out hover:transition-none",
    "disabled:cursor-not-allowed disabled:shadow-none aria-busy:cursor-progress",
    focusRing,
  ],
  variants: {
    variant: {
      // The call to action: dark in light, gold in dark, with a bevel.
      "solid-cta": [
        "border border-button-cta-default bg-button-cta-default text-button-cta-default shadow-cta-neutral-default",
        "hover:border-button-cta-hover hover:bg-button-cta-hover hover:text-button-cta-hover",
        "active:bg-button-cta-active active:text-button-cta-active active:shadow-cta-neutral-active",
        "disabled:border-button-cta-disabled disabled:bg-button-cta-disabled disabled:text-button-cta-disabled",
      ],
      // The default: a light, bordered button with a small shadow.
      "solid-neutral": [
        "border border-neutral-subtle-default bg-neutral-subtle-default text-neutral-normal-default shadow-sm",
        "hover:border-neutral-subtle-hover hover:bg-neutral-subtle-hover hover:text-neutral-normal-hover",
        "active:border-neutral-subtle-active active:bg-neutral-subtle-hover active:text-neutral-normal-active active:shadow-md",
        "disabled:border-neutral-subtle-disabled disabled:bg-neutral-subtle-disabled disabled:text-neutral-normal-disabled",
      ],
      // A filter in a toolbar: a stronger border, no shadow until hovered.
      "solid-filter": [
        "border border-neutral-normal-default bg-neutral-subtle-default text-neutral-normal-default",
        "hover:border-neutral-normal-hover hover:bg-neutral-subtle-hover hover:text-neutral-normal-hover hover:shadow-sm",
        "active:border-neutral-normal-active active:bg-neutral-subtle-active active:text-neutral-normal-active",
        "disabled:border-neutral-subtle-disabled disabled:bg-neutral-subtle-disabled disabled:text-neutral-normal-disabled",
      ],
      "solid-accent": [
        "border border-accent-subtle-default bg-accent-subtle-default text-accent-normal-default shadow-sm",
        "hover:border-accent-subtle-hover hover:text-accent-normal-hover",
        "active:border-accent-subtle-active active:text-accent-normal-active active:shadow-md",
        "disabled:border-accent-subtle-disabled disabled:bg-accent-subtle-disabled disabled:text-accent-normal-disabled",
      ],
      // Deletes or rejects, as the last step: solid red with a bevel.
      "solid-destructive": [
        "border border-button-destructive-default bg-button-destructive-default text-button-destructive-default shadow-cta-destructive-default",
        "hover:bg-button-destructive-hover hover:text-button-destructive-hover",
        "active:bg-button-destructive-active active:text-button-destructive-active active:shadow-cta-destructive-active",
        "disabled:border-button-destructive-disabled disabled:bg-button-destructive-disabled disabled:text-button-destructive-disabled",
      ],
      // Rejects or removes among other actions: a red tint.
      "solid-destructive-subtle": [
        "border border-danger-normal-default bg-danger-subtle-default text-danger-normal-default",
        "hover:border-danger-normal-hover hover:bg-danger-subtle-hover hover:text-danger-normal-hover",
        "active:border-danger-normal-active active:bg-danger-subtle-active active:text-danger-normal-active",
        "disabled:border-danger-normal-disabled disabled:bg-danger-subtle-disabled disabled:text-danger-normal-disabled",
      ],
      "ghost-neutral": [
        "text-neutral-normal-default hover:bg-interactive-neutral-normal-hover hover:text-neutral-normal-hover",
        "active:bg-interactive-neutral-prominent-hover active:text-neutral-normal-active active:shadow-sm",
        "disabled:bg-transparent disabled:text-neutral-normal-disabled",
      ],
      "ghost-accent": [
        "text-accent-normal-default hover:bg-interactive-neutral-normal-hover hover:text-accent-normal-hover",
        "active:bg-interactive-neutral-prominent-hover active:text-accent-normal-active active:shadow-sm",
        "disabled:bg-transparent disabled:text-accent-normal-disabled",
      ],
      "ghost-destructive": [
        "text-danger-normal-default hover:bg-danger-subtle-hover hover:text-danger-normal-hover",
        "active:bg-danger-subtle-active active:text-danger-normal-active active:shadow-sm",
        "disabled:bg-transparent disabled:text-danger-normal-disabled",
      ],
      "link-neutral": [
        "underline-offset-2 text-neutral-normal-default hover:text-neutral-normal-hover hover:underline",
        "active:text-neutral-normal-active disabled:text-neutral-normal-disabled disabled:no-underline",
      ],
      "link-accent": [
        "underline-offset-2 text-accent-normal-default hover:text-accent-normal-hover hover:underline",
        "active:text-accent-normal-active disabled:text-accent-normal-disabled disabled:no-underline",
      ],
      "link-destructive": [
        "underline-offset-2 text-danger-normal-default hover:text-danger-normal-hover hover:underline",
        "active:text-danger-normal-active disabled:text-danger-normal-disabled disabled:no-underline",
      ],
    },
    size: {
      sm: "h-6 rounded-sm px-1.5 typography-button-small",
      md: "h-8 rounded-sm px-2 typography-button-medium",
      lg: "h-10 rounded-md px-3 typography-button-large",
      xl: "h-12 rounded-md px-4 typography-button-large",
    },
    // A filter that's on: the prominent fill and the boldest edge.
    isSelected: { true: "", false: "" },
    fullWidth: { true: "w-full", false: "w-fit" },
    // Two buttons joined into one control, like a split button.
    cutoffLeft: { true: "rounded-l-none border-l-0" },
    cutoffRight: { true: "rounded-r-none border-r-0" },
  },
  compoundVariants: [
    {
      variant: "solid-filter",
      isSelected: true,
      class:
        "border-neutral-boldest-default bg-neutral-prominent-default text-neutral-prominent-default hover:border-neutral-bolder-hover hover:bg-neutral-prominent-hover hover:text-neutral-prominent-hover active:border-neutral-bolder-active active:bg-neutral-prominent-active",
    },
    {
      variant: ["ghost-neutral", "solid-neutral"],
      isSelected: true,
      class: "border-accent-normal-hover bg-accent-subtle-default text-accent-normal-default hover:text-accent-normal-hover",
    },
    // A link is text: no height or padding from its size, only its type.
    { variant: ["link-neutral", "link-accent", "link-destructive"], class: "h-auto rounded-none px-0" },
    // Slash's CTA loses its border in dark, where the fill alone reads.
    { variant: "solid-cta", class: "dark:border-transparent dark:hover:border-transparent" },
  ],
  defaultVariants: { variant: "solid-neutral", size: "md", isSelected: false, fullWidth: false },
});

type ButtonVariants = VariantProps<typeof buttonStyles>;
type ButtonSize = NonNullable<ButtonVariants["size"]>;

const ButtonContext = createContext<{ size: ButtonSize }>({ size: "md" });

/** Icon size by button size: 14px in small, 16px in medium, 20px in large and extra large. */
export const ICON_SIZE: Record<ButtonSize, string> = {
  sm: "size-icons-sm",
  md: "size-icons-md",
  lg: "size-icons-lg",
  xl: "size-icons-lg",
};

/** The loading spinner's size by button size: the icon's. */
const SPINNER_SIZE = { sm: "sm", md: "md", lg: "lg", xl: "lg" } as const satisfies Record<ButtonSize, string>;

export type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "onClick"> &
  ButtonVariants & {
    /** Shows a spinner before the label and blocks clicks. Also on while a promise from onClick runs. */
    loading?: boolean;
    /** While loading, show the spinner alone, at the label's place. */
    shouldLoadingReplaceChildren?: boolean;
    onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
  };

const ButtonRoot = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size = "md", isSelected, fullWidth, cutoffLeft, cutoffRight, loading = false, shouldLoadingReplaceChildren = false, disabled, onClick, type = "button", className, children, ...props },
  ref,
) {
  const [running, setRunning] = useState(false);
  const busy = loading || running;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (busy || disabled) {
      event.preventDefault();
      return;
    }
    const result = onClick?.(event);
    if (result instanceof Promise) {
      setRunning(true);
      result.finally(() => setRunning(false));
    }
  };

  return (
    <ButtonContext.Provider value={{ size: size ?? "md" }}>
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-pressed={variant === "solid-filter" && isSelected !== undefined ? Boolean(isSelected) : undefined}
        data-loading={busy || undefined}
        // So a ButtonGroup can draw a line between solid fills, which have no edge of their own.
        data-variant={variant ?? "solid-neutral"}
        onClick={handleClick}
        className={buttonStyles({ variant, size, isSelected, fullWidth, cutoffLeft, cutoffRight, className })}
        {...props}
      >
        {/* The button says it's busy with aria-busy, so the spinner is only a picture. */}
        {busy ? <Spinner aria-hidden size={SPINNER_SIZE[size ?? "md"]} /> : null}
        {busy && shouldLoadingReplaceChildren ? null : children}
      </button>
    </ButtonContext.Provider>
  );
});

export type ButtonIconProps = {
  /** A Phosphor icon, by its component: `icon={Check}`. */
  icon: PhosphorIcon;
  /** Regular, or fill for a selected or active state. */
  weight?: "regular" | "fill";
  className?: string;
};

/** An icon inside a Button, sized to the button. */
export function ButtonIcon({ icon: Icon, weight = "regular", className }: ButtonIconProps) {
  const { size } = useContext(ButtonContext);
  return <Icon aria-hidden weight={weight} className={cn(ICON_SIZE[size], "shrink-0", className)} />;
}

/** Slash's button, with its icon as Button.Icon. */
export const Button = Object.assign(ButtonRoot, { Icon: ButtonIcon });
