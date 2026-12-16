"use client";

// Entity icon: the small picture Slash puts before a card, a card group or a virtual account, in a
// row, a select or a panel's header. A card shows its art (black, gold, silver, virtual or a partner's)
// with the network's mark, or a pause mark when it's paused; a group and an account are drawn in a
// text color with a soft light from the top left, like the black card: neutral and prominent by default,
// subtle when disabled or unselected, or any color and tone.
//
//   <EntityIcon type="card" variant="gold" />
//   <EntityIcon type="card" variant="virtual" state="paused" />
//   <EntityIcon type="card-group" state="disabled" />
//   <EntityIcon type="account" state="unselected" size="sm" />
//   <EntityIcon type="account" color="success" tone="normal" />

import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { tv, type VariantProps } from "../lib/tv";

// A square box at an icon's sizes, 16, 20 and 32px, so it lines up with an icon in the same place.
// A card or a group fills its width, centered in the height; nothing around it.
export const entityIconStyles = tv({
  base: "inline-block shrink-0",
  variants: {
    size: {
      sm: "size-icons-md",
      md: "size-icons-lg",
      lg: "size-icons-2xl",
    },
  },
  defaultVariants: { size: "md" },
});

export type EntityIconColor = "neutral" | "accent" | "info" | "success" | "warning" | "danger";
export type EntityIconTone = "subtle" | "normal" | "prominent";

// A group's and an account's color: the text colors, as icons take, so they follow the theme.
const TEXT: Record<EntityIconColor, Record<EntityIconTone, string>> = {
  neutral: { subtle: "text-neutral-subtle-default", normal: "text-neutral-normal-default", prominent: "text-neutral-prominent-default" },
  accent: { subtle: "text-accent-subtle-default", normal: "text-accent-normal-default", prominent: "text-accent-prominent-default" },
  info: { subtle: "text-info-subtle-default", normal: "text-info-normal-default", prominent: "text-info-prominent-default" },
  success: { subtle: "text-success-subtle-default", normal: "text-success-normal-default", prominent: "text-success-prominent-default" },
  warning: { subtle: "text-warning-subtle-default", normal: "text-warning-normal-default", prominent: "text-warning-prominent-default" },
  danger: { subtle: "text-danger-subtle-default", normal: "text-danger-normal-default", prominent: "text-danger-prominent-default" },
};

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
    | ({ type: "card-group"; variant?: never; state?: "active" | "disabled" } & Tinted)
    | ({ type: "account"; variant?: never; state?: "selected" | "unselected" } & Tinted)
  );

type Tinted = {
  /** A group's or an account's color family. Neutral by default. */
  color?: EntityIconColor;
  /** How strong its color is. Prominent by default; subtle when disabled or unselected. */
  tone?: EntityIconTone;
};

/** A shape in the current color with a soft light from its top left, like the black card's. */
function Lit({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-light`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.65" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="currentColor">{children}</g>
      <g fill={`url(#${id}-light)`}>{children}</g>
    </>
  );
}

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

export function EntityIcon(all: EntityIconProps) {
  const { type, variant, state, size, label, className, ...rest } = all;
  const { color, tone: toneProp, ...props } = rest as typeof rest & Tinted;
  const id = `entity-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";

  // A card's 22 by 16 picture, centered in a 22 by 22 square.
  let viewBox = "0 -3 22 22";
  let tint: string | undefined;
  let name: string;
  let picture: ReactNode;

  if (type === "card") {
    const v = variant ?? "virtual";
    const paused = state === "paused";
    name = `${CARD_ART[v].name}${paused ? ", paused" : ""}`;
    picture = <CardArt variant={v} paused={paused} id={id} />;
  } else if (type === "card-group") {
    const disabled = state === "disabled";
    tint = TEXT[color ?? "neutral"][toneProp ?? (disabled ? "subtle" : "prominent")];
    name = `Card group${disabled ? ", disabled" : ""}`;
    // A card holder, 20 by 14 in the card's 22 by 16 box, with a pocket cut across its top.
    picture = (
      <Lit id={id}>
      <path
        fillRule="evenodd"
        d="M3 1h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1 2a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2.5a4.5 3 0 0 0 9 0H18a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1Z"
      />
      </Lit>
    );
  } else {
    viewBox = "0 0 22 22";
    tint = TEXT[color ?? "neutral"][toneProp ?? (state === "unselected" ? "subtle" : "prominent")];
    name = "Virtual account";
    // Four rounded diamonds in a ring.
    picture = (
      <Lit id={id}>
        {[
          [5, 11],
          [11, 5],
          [17, 11],
          [11, 17],
        ].map(([cx, cy]) => (
          <rect key={`${cx}-${cy}`} x={cx - 2.8} y={cy - 2.8} width="5.6" height="5.6" rx="0.9" transform={`rotate(45 ${cx} ${cy})`} />
        ))}
      </Lit>
    );
  }

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      role={hidden ? undefined : "img"}
      aria-label={hidden ? undefined : (label ?? name)}
      className={entityIconStyles({ size, className: [tint, className] })}
      {...props}
    >
      {picture}
    </svg>
  );
}
