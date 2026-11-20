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


function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-mono-label-12 text-tertiary">{children}</span>;
}

function Utility({ children }: { children: React.ReactNode }) {
  return <code className="text-mono-label-12 text-secondary">{children}</code>;
}

/** A row in a token table: visual, name and utility, value, description. */
function Row({ visual, token }: { visual: React.ReactNode; token: Named }) {
  return (
    <div className="grid grid-cols-[40px_200px_160px_1fr] items-center gap-4 border-b border-divider-secondary py-2.5 last:border-b-0">
      <div className="flex items-center">{visual}</div>
      <div className="flex min-w-0 flex-col">
        <span className="text-label-14-medium">{token.name}</span>
        <Utility>{token.utility}</Utility>
      </div>
      <div className="flex min-w-0 flex-col">
        <Meta>{token.css}</Meta>
        {token.aliasOf ? <Meta>{token.aliasOf}</Meta> : null}
      </div>
      <span className="text-body-12 text-secondary">{token.description}</span>
    </div>
  );
}

function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col">
        <h3 className="text-label-12-medium text-tertiary">{title}</h3>
        {description ? <p className="text-body-12 text-tertiary">{description}</p> : null}
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

// ---- typography ---------------------------------------------------------------

type TypeValue = { fontSize: { value: number }; lineHeight: number; letterSpacing: { value: number } };

const SAMPLE: Record<string, string> = {
  heading: "Review the submission policy",
  label: "Needs review · 3",
  body: "Collect what the card policy needs and remind people until it's in. Claude rebuilt the flow on the mock API, so every step plays.",
  "mono-label": "DES-865 · ds_get_entry",
  "mono-body": "kind: component\nid: button\nstatus: experimental",
};

const metrics = (t: Named) => {
  const v = t.value as TypeValue;
  const lh = Math.round(v.fontSize.value * v.lineHeight);
  return `${v.fontSize.value} / ${lh}${v.letterSpacing.value ? ` · ${v.letterSpacing.value}px` : ""}`;
};

/** How a class is built, as chips. */
function Anatomy() {
  const part = (text: string, label: string, optional = false) => (
    <span className="flex flex-col items-center gap-1">
      <code className={`rounded-xs px-1.5 text-mono-label-14 ${optional ? "border border-dashed border-primary text-secondary" : "bg-muted text-primary"}`}>{text}</code>
      <span className="text-label-11 text-tertiary">{label}</span>
    </span>
  );
  return (
    <div className="flex items-start gap-4 rounded-sm border border-tertiary bg-tertiary px-4 py-3">
      {part("text-", "always")}
      {part("mono-", "label, body", true)}
      {part("label", "heading, label, body")}
      {part("-14", "size")}
      {part("-medium", "medium, semibold", true)}
    </div>
  );
}

function SizeRows({ tokens, mono = false }: { tokens: Named[]; mono?: boolean }) {
  return (
    <>
      {tokens.map((t) => {
        const group = t.id.split(".")[1];
        const cls = (t.variants ?? []).find((v) => v === `text-${mono ? "mono-" : ""}${group}-${t.id.split(".")[2]}`)!;
        return (
          <div key={`${t.id}${mono}`} className="grid grid-cols-[220px_1fr] items-baseline gap-6 border-b border-divider-secondary py-3 last:border-b-0">
            <div className="flex flex-col">
              <Utility>{cls}</Utility>
              <Meta>{metrics(t)}</Meta>
            </div>
            <div className={`${cls} max-w-140 whitespace-pre-wrap`}>{SAMPLE[mono ? `mono-${group}` : group]}</div>
          </div>
        );
      })}
    </>
  );
}

/** One size in all three weights. */
function Weights({ token, mono = false }: { token: Named; mono?: boolean }) {
  const [, group, size] = token.id.split(".");
  const base = `text-${mono ? "mono-" : ""}${group}-${size}`;
  const classes = (token.variants ?? []).filter((v) => v === base || v === `${base}-medium` || v === `${base}-semibold`);
  return (
    <div className="grid grid-cols-3 gap-4">
      {classes.map((cls) => (
        <div key={cls} className="flex flex-col gap-1 rounded-sm border border-tertiary px-4 py-3">
          <span className={`${cls} truncate`}>{SAMPLE[mono ? `mono-${group}` : group].split("\n")[0]}</span>
          <Utility>{cls}</Utility>
        </div>
      ))}
    </div>
  );
}

export function TypeSpecimen({ tokens }: { tokens: Named[] }) {
  const families = tokens.filter((t) => t.id.startsWith("font.family."));
  const group = (g: string) => tokens.filter((t) => t.id.startsWith(`type.${g}.`));
  const byId = new Map(tokens.map((t) => [t.id, t]));
  return (
    <div className="flex flex-col gap-10">
      <Group title="How a class is built">
        <Anatomy />
      </Group>

      <Group title="Families">
        {families.map((t) => (
          <Row
            key={t.id}
            token={t}
            visual={<span className={`text-heading-24 ${t.id.endsWith("mono") ? "font-mono" : "font-sans"}`}>Aa</span>}
          />
        ))}
      </Group>

      <Group title="Heading" description="Titles of pages, panels and sections. Usually semibold.">
        <SizeRows tokens={group("heading")} />
      </Group>
      <Group title="Label" description="A single line of UI. Label 14 is the default for app text.">
        <SizeRows tokens={group("label")} />
      </Group>
      <Group title="Body" description="Text that wraps onto more lines.">
        <SizeRows tokens={group("body")} />
      </Group>

      <Group title="Weights" description="Normal by default; add -medium or -semibold.">
        <div className="flex flex-col gap-3">
          <Weights token={byId.get("type.heading.20")!} />
          <Weights token={byId.get("type.label.14")!} />
          <Weights token={byId.get("type.body.14")!} />
        </div>
      </Group>

      <Group title="Mono" description="Label and body in Geist Mono, same sizes and weights, no tracking.">
        <SizeRows tokens={group("label").filter((t) => ["type.label.12", "type.label.13", "type.label.14"].includes(t.id))} mono />
        <SizeRows tokens={group("body").filter((t) => ["type.body.12", "type.body.13"].includes(t.id))} mono />
        <div className="pt-3">
          <Weights token={byId.get("type.label.14")!} mono />
        </div>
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
    ...(unit ? [tokenRow(unit, <Slot className="w-16" />)] : []),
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
      rows={tokens.map((t) => tokenRow(t, <span className={`h-8 w-12 shrink-0 bg-primary material-small ${RADIUS_CLASS[t.id]}`} />))}
    />
  );
}

// Literal class names, so Tailwind sees them in source: each material on the background and the
// radius it pairs with, and the radius said in words for the table.
const MATERIAL_SAMPLE: Record<string, { className: string; pairs: string }> = {
  "material.small": { className: "rounded-sm bg-primary material-small", pairs: "rounded-sm" },
  "material.medium": { className: "rounded-md bg-primary material-medium", pairs: "rounded-md" },
  "material.large": { className: "rounded-lg bg-primary material-large", pairs: "rounded-lg" },
  "material.tooltip": { className: "rounded-sm bg-inverse-primary material-tooltip", pairs: "rounded-sm" },
  "material.popover": { className: "rounded-md bg-primary material-popover", pairs: "rounded-md" },
  "material.modal": { className: "rounded-lg bg-primary material-modal", pairs: "rounded-lg" },
  "ring.width.default": { className: "rounded-sm bg-primary material-small", pairs: "" },
  "ring.width.thin": { className: "rounded-sm bg-primary material-small material-thin", pairs: "" },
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
      use: ring || !sample ? (t.description ?? undefined) : `${t.description} With ${sample.pairs}.`,
    };
  });
  return <TokenTable label="Materials" rows={rows} />;
}

export function MotionSpecimen({ tokens }: { tokens: Named[] }) {
  return <TokenTable label="Motion" rows={tokens.map((t) => tokenRow(t))} />;
}
