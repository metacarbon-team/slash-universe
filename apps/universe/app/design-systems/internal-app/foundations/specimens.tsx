// Specimens for the Internal app foundations page. Each one renders tokens with
// the real Tailwind utilities, so what you see is what components get.

import type { Token } from "@slash-universe/internal-app";
import { TokenTable, type TokenRow } from "./token-table";

type Named = Token & { name: string; variants?: string[] };

const RADIUS_CLASS: Record<string, string> = {
  "radius.xs": "rounded-xs",
  "radius.sm": "rounded-sm",
  "radius.md": "rounded-md",
  "radius.lg": "rounded-lg",
  "radius.xl": "rounded-xl",
  "radius.full": "rounded-full",
};

/** Several token tables on one page, each under a small heading. */
export function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-label-14-medium">{title}</h3>
        {description ? <p className="text-body-13 text-secondary">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

// ---- typography ---------------------------------------------------------------

type TypeValue = { fontSize: { value: number }; lineHeight: number; letterSpacing: { value: number } };

/** "16 / 24", and the tracking when there is some. */
const metrics = (t: Named) => {
  const v = t.value as TypeValue;
  const lh = Math.round(v.fontSize.value * v.lineHeight);
  return `${v.fontSize.value} / ${lh}${v.letterSpacing.value ? ` · ${v.letterSpacing.value}px` : ""}`;
};

// Literal class names, so Tailwind sees them in source.
const WEIGHT_SAMPLE: Record<string, { className: string; utility: string }> = {
  "font.weight.normal": { className: "text-label-16", utility: "(default)" },
  "font.weight.medium": { className: "text-label-16-medium", utility: "-medium" },
  "font.weight.semibold": { className: "text-label-16-semibold", utility: "-semibold" },
};

// A style's own description ends with its metrics, which the Value column already shows.
const withoutMetrics = (s?: string | null) => s?.replace(/\s*\d+ \/ \d+\.?$/, "") ?? undefined;

export function TypeSpecimen({ tokens }: { tokens: Named[] }) {
  const families = tokens.filter((t) => t.id.startsWith("font.family."));
  const weights = tokens.filter((t) => t.id.startsWith("font.weight."));
  const styles = (g: string) =>
    tokens
      .filter((t) => t.id.startsWith(`type.${g}.`))
      .map((t) => ({
        ...tokenRow(t, <Slot className="w-12">{<span className={t.utility ?? ""}>Aa</span>}</Slot>),
        value: metrics(t),
        use: withoutMetrics(t.description),
      }));
  return (
    <div className="flex flex-col gap-6">
      <Group title="Families and weights" description="Geist for everything, Geist Mono for code and ids. Normal weight unless a style adds medium or semibold.">
        <TokenTable
          label="Families and weights"
          rows={[
            ...families.map((t) => ({
              ...tokenRow(
                t,
                <Slot className="w-12">
                  <span className={t.id.endsWith("mono") ? "text-mono-label-20" : "text-label-20"}>Aa</span>
                </Slot>,
              ),
              value: (t.value as string[])[1] ?? t.css,
            })),
            ...weights.map((t) => ({
              ...tokenRow(
                t,
                <Slot className="w-12">
                  <span className={WEIGHT_SAMPLE[t.id]?.className}>Aa</span>
                </Slot>,
              ),
              utility: WEIGHT_SAMPLE[t.id]?.utility,
            })),
          ]}
        />
      </Group>
      <Group title="Heading" description="Titles of pages, panels and sections, usually semibold.">
        <TokenTable label="Heading styles" rows={styles("heading")} />
      </Group>
      <Group title="Label" description="One line of UI. Label 14 is the default for app text. Each comes in mono too: text-mono-label-14.">
        <TokenTable label="Label styles" rows={styles("label")} />
      </Group>
      <Group title="Body" description="Text that wraps onto more lines, with a looser line height. Each comes in mono too: text-mono-body-13.">
        <TokenTable label="Body styles" rows={styles("body")} />
      </Group>
    </div>
  );
}

// ---- other foundations ----------------------------------------------------------

/** A fixed slot for a sample, so names line up when samples differ in size. */
function Slot({ className, children }: { className: string; children?: React.ReactNode }) {
  return <span className={`flex shrink-0 items-center ${className}`}>{children}</span>;
}

export function SpaceSpecimen({ tokens }: { tokens: Named[] }) {
  const unit = tokens.find((t) => t.id === "space.unit");
  const scale = tokens.filter((t) => t.id.startsWith("space.scale."));
  const rows: TokenRow[] = [
    // The unit has no utility of its own; it's the variable every step multiplies.
    ...(unit ? [{ ...tokenRow(unit, <Slot className="w-16" />), utility: unit.cssVar ?? undefined }] : []),
    ...scale.map((t) => {
      const px = Number(t.id.split(".").pop());
      // The step as Tailwind reads it: "p-1.5 · gap-1.5" is step 1.5.
      const step = t.utility?.split(" · ")[0].replace("p-", "") ?? String(px / 4);
      return {
        ...tokenRow(t),
        name: step,
        use: t.description ?? "None.",
        sample: (
          <Slot className="w-16">
            <span className="h-3 bg-inverse-primary" style={{ width: px }} />
          </Slot>
        ),
      };
    }),
  ];
  return <TokenTable label="Spacing" rows={rows} />;
}

// Literal class names, so Tailwind sees them in source: each size drawn at its size.
const SIZE_SAMPLE: Record<string, string> = {
  "size.icon.sm": "size-icon-sm rounded-xs bg-inverse-primary",
  "size.icon.md": "size-icon-md rounded-xs bg-inverse-primary",
  "size.avatar.sm": "size-avatar-sm rounded-full bg-muted",
  "size.avatar.md": "size-avatar-md rounded-full bg-muted",
  "size.avatar.lg": "size-avatar-lg rounded-full bg-muted",
  "size.control.xs": "h-control-xs w-12 rounded-sm bg-primary material-small",
  "size.control.sm": "h-control-sm w-12 rounded-sm bg-primary material-small",
  "size.control.md": "h-control-md w-12 rounded-sm bg-primary material-small",
  "size.control.lg": "h-control-lg w-12 rounded-sm bg-primary material-small",
};

export function SizeSpecimen({ tokens }: { tokens: Named[] }) {
  const sizes = tokens.filter((t) => t.id.startsWith("size."));
  // Layout widths are too wide for a sample here; the examples show them at full width.
  const rows = sizes.map((t) => tokenRow(t, <Slot className="w-12">{SIZE_SAMPLE[t.id] ? <span className={SIZE_SAMPLE[t.id]} /> : null}</Slot>));
  return <TokenTable label="Sizes" rows={rows} />;
}

/** A token as a row of a TokenTable, with a sample drawn here on the server. */
const tokenRow = (t: Named, sample?: React.ReactNode): TokenRow => ({
  id: t.id,
  name: t.name,
  utility: t.utility ?? undefined,
  value: t.css,
  use: t.description ?? undefined,
  sample,
});

export function RadiusSpecimen({ tokens }: { tokens: Named[] }) {
  return (
    <TokenTable
      label="Radii"
      rows={tokens.map((t) => tokenRow(t, <span className={`h-8 w-12 shrink-0 bg-primary material-flat ${RADIUS_CLASS[t.id]}`} />))}
    />
  );
}

// Literal class names, so Tailwind sees them in source: each material on the background. Base
// materials and the rings share one radius, since a base material doesn't set the corners;
// a floating one says in words the radius its components use.
const MATERIAL_SAMPLE: Record<string, { className: string; pairs?: string }> = {
  "material.flat": { className: "rounded-md bg-primary material-flat" },
  "material.small": { className: "rounded-md bg-primary material-small" },
  "material.medium": { className: "rounded-md bg-primary material-medium" },
  "material.large": { className: "rounded-md bg-primary material-large" },
  "material.tooltip": { className: "rounded-sm bg-inverse-primary material-tooltip", pairs: "rounded-sm" },
  "material.popover": { className: "rounded-md bg-primary material-popover", pairs: "rounded-md" },
  "material.modal": { className: "rounded-lg bg-primary material-modal", pairs: "rounded-lg" },
  "ring.width.default": { className: "rounded-md bg-primary material-flat" },
  "ring.width.thin": { className: "rounded-md bg-primary material-flat material-thin" },
};

/** "0px 4px 8px -2px #0000000a" and the like: the widest blur of a material's shadows, under its ring. */
const shadowOf = (css: string) => {
  const blurs = css.split(/,(?![^(]*\))/).slice(1).map((s) => Number(s.trim().split(/\s+/)[2]?.replace("px", "")) || 0);
  return blurs.length ? `${Math.max(...blurs)}px shadow` : css;
};

export function MaterialSpecimen({ tokens }: { tokens: Named[] }) {
  // Materials first, then the two ring widths.
  const ordered = [...tokens.filter((t) => t.id.startsWith("material.")), ...tokens.filter((t) => t.id.startsWith("ring."))];
  const rows = ordered.map((t) => {
    const sample = MATERIAL_SAMPLE[t.id];
    const ring = t.id.startsWith("ring.");
    return {
      ...tokenRow(t, <span className={`h-8 w-12 shrink-0 ${sample?.className ?? ""}`} />),
      // A material's value is a ring and soft shadows; the widest shadow says how high it sits.
      value: ring ? t.css : shadowOf(t.css),
      use: ring || !sample?.pairs ? (t.description ?? undefined) : `${t.description} With ${sample.pairs}.`,
    };
  });
  return <TokenTable label="Materials" rows={rows} />;
}

export function MotionSpecimen({ tokens }: { tokens: Named[] }) {
  return <TokenTable label="Motion" rows={tokens.map((t) => tokenRow(t))} />;
}
