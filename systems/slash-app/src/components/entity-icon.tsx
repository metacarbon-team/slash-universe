"use client";

// Entity icon: the small picture Slash puts before a card, a card group or a virtual account, in a
// row, a select or a panel's header. A card shows its art (black, gold, silver, virtual or a partner's)
// with the network's mark, or a pause mark when it's paused; a group and an account are drawn in the
// text colors, darker when active or selected.
//
//   <EntityIcon type="card" variant="gold" />
//   <EntityIcon type="card" variant="virtual" state="paused" />
//   <EntityIcon type="card-group" state="disabled" />
//   <EntityIcon type="account" state="unselected" size="sm" />

import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// Width sets the size; the height follows each picture's own shape.
export const entityIconStyles = tv({
  base: "inline-block h-auto shrink-0",
  variants: {
    size: {
      sm: "w-4",
      md: "w-5.5",
      lg: "w-8",
    },
    // A group and an account take the text colors, so they follow the theme.
    tone: {
      art: "",
      on: "text-neutral-prominent-default",
      off: "text-neutral-subtle-default",
    },
  },
  defaultVariants: { size: "md", tone: "art" },
});

type CardVariant ="black" | "gold" | "silver" | "virtual" | "partner";

// Card art: each card's own printed colors, fixed in light and dark, like a photo. The one place this
// system writes raw colors; everything else here takes tokens.
const CARD_ART: Record<CardVariant, { name: string; from: string; to: string; ink: string; inkOpacity: number; edge: string; wash: number }> = {
  black: { name: "Black card", from: "#4a4a48", to: "#1a1a19", ink: "#ffffff", inkOpacity: 1, edge: "#332d21", wash: 0.18 },
  gold: { name: "Gold card", from: "#f4eee1", to: "#c9b28a", ink: "#332d21", inkOpacity: 0.65, edge: "#4b3a1c", wash: 0.35 },
  silver: { name: "Silver card", from: "#f3f3f3", to: "#a3a8b1", ink: "#332d21", inkOpacity: 0.65, edge: "#4b3a1c", wash: 0.35 },
  virtual: { name: "Virtual card", from: "#f4f3f1", to: "#958f82", ink: "#332d21", inkOpacity: 0.65, edge: "#332d21", wash: 0.35 },
  partner: { name: "Partner card", from: "#2f86e8", to: "#0250a8", ink: "#ffffff", inkOpacity: 1, edge: "#332d21", wash: 0.25 },
};

type Size = NonNullable<VariantProps<typeof entityIconStyles>["size"]>;

type Common = Omit<ComponentPropsWithoutRef<"svg">, "children" | "type"> & {
  size?: Size;
  /** Its accessible name. Defaults to what it shows, like "Gold card, paused". */
  label?: string;
};

export type EntityIconProps = Common &
  (
    | {
        type: "card";
        /** The card's art. Black for a physical card, virtual for a virtual one. */
        variant?: CardVariant;
        /** Paused covers the mark with a pause sign; a closed card shows paused too. */
        state?: "active" | "paused";
      }
    | { type: "card-group"; variant?: never; state?: "active" | "disabled" }
    | { type: "account"; variant?: never; state?: "selected" | "unselected" }
  );

/** A card's art: a rounded card with a light from its top left, the network's mark, or a pause sign. */
function CardArt({ variant, paused, id }: { variant: CardVariant; paused: boolean; id: string }) {
  const art = CARD_ART[variant];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={art.from} />
          <stop offset="1" stopColor={art.to} />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0.25" y="0.25" width="21.5" height="15.5" rx="2.75" fill={`url(#${id}-fill)`} />
      <rect x="0.25" y="0.25" width="21.5" height="15.5" rx="2.75" fill={`url(#${id}-sheen)`} />
      {paused ? <rect x="0.25" y="0.25" width="21.5" height="15.5" rx="2.75" fill="#ffffff" fillOpacity={art.wash} /> : null}
      <rect x="0.25" y="0.25" width="21.5" height="15.5" rx="2.75" fill="none" stroke={art.edge} strokeOpacity="0.3" strokeWidth="0.5" />
      {paused ? (
        <g fill={art.ink} fillOpacity="0.5">
          <rect x="7.5" y="4" width="2.5" height="8" rx="0.5" />
          <rect x="12" y="4" width="2.5" height="8" rx="0.5" />
        </g>
      ) : (
        <text x="18.75" y="13" textAnchor="end" fontSize="5.5" fontWeight="800" fontStyle="italic" letterSpacing="-0.1" fill={art.ink} fillOpacity={art.inkOpacity}>
          VISA
        </text>
      )}
    </>
  );
}

export function EntityIcon({ type, variant, state, size, label, className, ...props }: EntityIconProps) {
  const id = `entity-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";

  let viewBox = "0 0 22 16";
  let tone: "art" | "on" | "off" = "art";
  let name: string;
  let picture: ReactNode;

  if (type === "card") {
    const v = variant ?? "virtual";
    const paused = state === "paused";
    name = `${CARD_ART[v].name}${paused ? ", paused" : ""}`;
    picture = <CardArt variant={v} paused={paused} id={id} />;
  } else if (type === "card-group") {
    const disabled = state === "disabled";
    tone = disabled ? "off" : "on";
    name = `Card group${disabled ? ", disabled" : ""}`;
    // A card holder, 20 by 14 in the card's 22 by 16 box, with a pocket cut across its top.
    picture = (
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M3 1h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1 2a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2.5a4.5 3 0 0 0 9 0H18a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1Z"
      />
    );
  } else {
    viewBox = "0 0 22 22";
    tone = state === "unselected" ? "off" : "on";
    name = "Virtual account";
    // Four rounded diamonds in a ring.
    picture = (
      <g fill="currentColor">
        {[
          [5, 11],
          [11, 5],
          [17, 11],
          [11, 17],
        ].map(([cx, cy]) => (
          <rect key={`${cx}-${cy}`} x={cx - 2.8} y={cy - 2.8} width="5.6" height="5.6" rx="0.9" transform={`rotate(45 ${cx} ${cy})`} />
        ))}
      </g>
    );
  }

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      role={hidden ? undefined : "img"}
      aria-label={hidden ? undefined : (label ?? name)}
      className={entityIconStyles({ size, tone, className })}
      {...props}
    >
      {picture}
    </svg>
  );
}
