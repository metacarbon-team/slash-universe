"use client";

// Stepper: the steps of a flow, in a column at its left, like Recipient, Payment details,
// Additional information and Review in send money. The current step is darkest, with a 2px line
// at its left that slides as you move on. Steps you've reached can be clicked to go back; steps
// past the furthest one you've reached are disabled until you get there.
//
//   <Stepper.Root value={step} onValueChange={setStep} reached={furthest} aria-label="Send money steps">
//     <Stepper.Step value="recipient" icon={IdentificationCard}>Recipient</Stepper.Step>
//     <Stepper.Step value="details" icon={ListDashes}>Payment details</Stepper.Step>
//     <Stepper.Step value="info" icon={BookmarkSimple}>Additional information</Stepper.Step>
//     <Stepper.Step value="review" icon={Article}>Review</Stepper.Step>
//   </Stepper.Root>
//
// It's Base UI's vertical tabs: arrows move between the steps you can reach. It switches nothing
// itself: show the current step's content from `value`.

import { Tabs as Base } from "@base-ui/react/tabs";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Children, createContext, isValidElement, useContext, type ReactNode } from "react";
import { tv } from "../lib/tv";

export const stepperStyles = tv({
  slots: {
    root: "",
    // A column of steps, 4px apart, as wide as the longest; the line runs at its left edge.
    list: "relative flex w-min flex-col items-start gap-1",
    // Slash's step: 36px, 8px in, 6px from the line; body medium.
    step: [
      "group/step relative ms-1.5 flex h-9 cursor-pointer items-center gap-1 rounded-xs px-2 whitespace-nowrap outline-none",
      "typography-body-medium text-neutral-normal-default transition-colors duration-100 ease-out",
      "hover:bg-neutral-normal-hover hover:text-neutral-normal-hover hover:transition-none",
      "data-active:text-neutral-prominent-active data-active:hover:bg-transparent",
      "data-disabled:cursor-not-allowed data-disabled:text-neutral-subtle-disabled data-disabled:hover:bg-transparent",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
    ],
    icon: "size-icons-md shrink-0",
    // The current step's line: 2px, neutral bold, sliding to the step.
    indicator: [
      "absolute top-(--active-tab-top) left-0 z-10 h-(--active-tab-height) w-0.5 bg-neutral-bold-active",
      "transition-[top,height] duration-100 ease-out motion-reduce:transition-none",
    ],
  },
});

type StepperContextValue = { order: string[]; reachedIndex: number };
const StepperContext = createContext<StepperContextValue>({ order: [], reachedIndex: 0 });

export type StepperRootProps = {
  /** The current step's value. */
  value: string;
  /** Called with a step's value when one is picked. */
  onValueChange?: (value: string) => void;
  /** The furthest step reached: it and every step before it can be picked. The current step by default. */
  reached?: string;
  /** Names the steps for screen readers, like "Send money steps". */
  "aria-label"?: string;
  className?: string;
  /** Stepper.Step elements, in order. */
  children: ReactNode;
};

function Root({ value, onValueChange, reached, "aria-label": ariaLabel, className, children }: StepperRootProps) {
  const order = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => (child.props as { value?: string }).value)
    .filter((v): v is string => typeof v === "string");
  const reachedIndex = Math.max(order.indexOf(reached ?? value), order.indexOf(value));
  const s = stepperStyles();
  return (
    <StepperContext.Provider value={{ order, reachedIndex }}>
      <Base.Root value={value} onValueChange={(next) => onValueChange?.(String(next))} orientation="vertical" className={s.root({ className })}>
        <Base.List aria-label={ariaLabel} className={s.list()}>
          <Base.Indicator className={s.indicator()} />
          {children}
        </Base.List>
      </Base.Root>
    </StepperContext.Provider>
  );
}

export type StepperStepProps = {
  value: string;
  /** A Phosphor icon before the label, by its component: `icon={ListDashes}`. */
  icon?: PhosphorIcon;
  /** Off even once reached, like a step that doesn't apply. */
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** One step: disabled until it's reached, then a way back to it. */
function Step({ value, icon: Icon, disabled, className, children }: StepperStepProps) {
  const { order, reachedIndex } = useContext(StepperContext);
  const index = order.indexOf(value);
  const ahead = index > reachedIndex;
  return (
    <Base.Tab value={value} disabled={disabled || ahead} className={stepperStyles().step({ className })}>
      {Icon ? <Icon aria-hidden className={stepperStyles().icon()} /> : null}
      {children}
    </Base.Tab>
  );
}

/** The flow's steps, as compound parts. */
export const Stepper = { Root, Step };
