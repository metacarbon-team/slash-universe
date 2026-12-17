"use client";

// InputGroup: fields joined into one control, like Button group for fields. A picker, like a currency
// Select, sits beside the text field it qualifies; the group squares their inner corners and overlaps
// their edges, so one line sits between each two. Pickers keep their own width; the Input.Field takes
// the rest. Inside an Input.Root, the label goes to the text field; name each picker with aria-label.
//
//   <Input.Root>
//     <Input.Label>Amount</Input.Label>
//     <InputGroup>
//       <Select.Root items={CURRENCIES} defaultValue="usd">
//         <Select.Trigger aria-label="Currency" />
//         <Select.Popup>…</Select.Popup>
//       </Select.Root>
//       <Input.Field placeholder="0.00" inputMode="decimal" />
//     </InputGroup>
//   </Input.Root>

import { createContext, useContext, type ComponentPropsWithoutRef } from "react";
import { tv } from "../lib/tv";

const InputGroupContext = createContext(false);

/** Whether a field sits in an InputGroup: a picker there doesn't take the label's id. */
export function useInInputGroup() {
  return useContext(InputGroupContext);
}

export const inputGroupStyles = tv({
  base: [
    "isolate flex w-full min-w-0 items-stretch",
    // Inner corners square; each field after the first slides 1px back over its neighbour's edge.
    // Only fields join: a picker's trigger (a button) and a field's frame (a div). Select leaves a hidden
    // form input after its trigger, and an open list puts focus-guard spans beside it; neither counts.
    "[&>:is(button,div)~:is(button,div)]:-ml-px [&>:is(button,div)~:is(button,div)]:rounded-l-none",
    "[&>:is(button,div):has(~:is(button,div))]:rounded-r-none",
    // Pickers keep their width; the text field takes the rest.
    "*:w-auto *:shrink-0 [&>[data-slot=field]]:min-w-0 [&>[data-slot=field]]:flex-1 [&>[data-slot=field]]:shrink",
    // The hovered, focused or open field draws its edge over its neighbours'.
    "*:hover:z-10 *:focus-within:z-20 *:focus-visible:z-20 *:data-[popup-open]:z-20",
  ],
});

export type InputGroupProps = ComponentPropsWithoutRef<"div">;

/** Fields joined into one control: a picker, like a currency Select, and the text field it qualifies. */
export function InputGroup({ className, children, ...props }: InputGroupProps) {
  return (
    <InputGroupContext.Provider value={true}>
      <div role="group" className={inputGroupStyles({ className })} {...props}>
        {children}
      </div>
    </InputGroupContext.Provider>
  );
}
