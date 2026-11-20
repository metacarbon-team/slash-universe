// Specimens for the Internal app foundations page. Each one renders tokens with
// the real Tailwind utilities, so what you see is what components get.

import type { Token } from "@slash-universe/internal-app";
import { TokenTable, type TokenRow } from "./token-table";
import {
  CaretUpDown,
  ChatCircle,
  Coins,
  CreditCard,
  Flag,
  Globe,
  House,
  Link as LinkIcon,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  Receipt,
  Rocket,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";

type Named = Token & { name: string; variants?: string[] };

const RADIUS_CLASS: Record<string, string> = {
  "radius.xs": "rounded-xs",
  "radius.sm": "rounded-sm",
  "radius.md": "rounded-md",
  "radius.lg": "rounded-lg",
  "radius.xl": "rounded-xl",
  "radius.full": "rounded-full",
};

// Literal class names, so Tailwind sees them in source. Each base material with the radius it pairs with.
const BASE_MATERIALS = [
  { id: "material.small", className: "material-small rounded-sm" },
  { id: "material.medium", className: "material-medium rounded-md" },
  { id: "material.large", className: "material-large rounded-lg" },
];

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

export function SpaceSpecimen({ tokens }: { tokens: Named[] }) {
  const scale = tokens.filter((t) => t.id.startsWith("space.scale."));
  return (
    <Group title="Scale">
      {scale.map((t) => {
        const step = t.id.split(".").pop();
        return (
          <div key={t.id} className="grid grid-cols-[48px_120px_80px_1fr] items-center gap-4 border-b border-divider-secondary py-2 last:border-b-0">
            <Meta>{step}px</Meta>
            <Utility>{t.utility?.split(" · ")[0]}</Utility>
            <div className="flex h-4 items-center">
              <span className="h-4 bg-inverse-primary" style={{ width: `${step}px` }} />
            </div>
            <span className="text-body-12 text-secondary">{t.description ?? "None."}</span>
          </div>
        );
      })}
    </Group>
  );
}

export function SizeSpecimen({ tokens }: { tokens: Named[] }) {
  const sizes = tokens.filter((t) => t.id.startsWith("size."));
  return (
    <Group title="Sizes">
      {sizes.map((t) => {
        const px = (t.value as { value: number }).value;
        const kind = t.utility?.split("-")[0];
        const visual =
          kind === "size" ? (
            <span className="rounded-xs border border-tertiary bg-selected" style={{ width: px, height: px }} />
          ) : kind === "h" ? (
            <span className="w-30 rounded-xs border border-tertiary bg-selected" style={{ height: px }} />
          ) : (
            <span className="h-2 rounded-xs bg-inverse-primary" style={{ width: px }} />
          );
        return (
          <div key={t.id} className="grid grid-cols-[200px_520px_1fr] items-center gap-4 border-b border-divider-secondary py-2.5 last:border-b-0">
            <div className="flex flex-col">
              <span className="text-label-14-medium">{t.name}</span>
              <Utility>{t.utility}</Utility>
            </div>
            <div className="flex items-center">{visual}</div>
            <div className="flex flex-col">
              <Meta>{t.css}</Meta>
              <span className="text-body-12 text-secondary">{t.description}</span>
            </div>
          </div>
        );
      })}
    </Group>
  );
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

export function MaterialSpecimen({ tokens }: { tokens: Named[] }) {
  const byId = new Map(tokens.map((t) => [t.id, t]));
  const label = (id: string) => (
    <>
      <Utility>{byId.get(id)?.utility}</Utility>
      <span className="text-body-12 text-secondary">{byId.get(id)?.description}</span>
    </>
  );
  return (
    <div className="flex flex-col gap-10">
      <Group title="Base" description="Surfaces that sit on the page. Shown on the secondary background, with the radius each pairs with.">
        <div className="grid grid-cols-3 gap-6 rounded-lg bg-secondary p-8">
          {BASE_MATERIALS.map(({ id, className }) => (
            <div key={id} className={`flex flex-col gap-1 bg-primary p-4 ${className}`}>
              <span className="text-label-14-medium">{byId.get(id)?.name}</span>
              {label(id)}
            </div>
          ))}
        </div>
      </Group>

      <Group title="Floating" description="Surfaces above the page, shown as the things they're for.">
        <div className="grid grid-cols-3 items-start gap-6 rounded-lg bg-secondary p-8">
          {/* Tooltip */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col items-start gap-2">
              <span className="flex h-control-md items-center rounded-sm border border-secondary bg-primary px-3">Approve</span>
              <span className="rounded-sm bg-inverse-primary px-2 py-1 text-label-12 text-inverse-primary material-tooltip">
                Approve version 3 <span className="text-inverse-tertiary">⌘ ↵</span>
              </span>
            </div>
            {label("material.tooltip")}
          </div>

          {/* Popover / menu */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col rounded-md bg-primary p-1 material-popover">
              {["App design", "Design systems", "Marketing website"].map((item, i) => (
                <span key={item} className={`flex h-control-md items-center rounded-sm px-2 ${i === 1 ? "bg-muted" : ""} ${i === 2 ? "text-disabled" : ""}`}>
                  {item}
                </span>
              ))}
            </div>
            {label("material.popover")}
          </div>

          {/* Modal */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 rounded-lg bg-primary p-4 material-modal">
              <span className="text-heading-16-semibold">Invite people</span>
              <span className="text-body-13 text-secondary">They get an email to sign in with Google, GitHub, Linear or email.</span>
              <span className="flex h-control-md items-center self-end rounded-sm bg-inverse-primary px-3 text-label-14-medium text-inverse-primary">Send invite</span>
            </div>
            {label("material.modal")}
          </div>
        </div>
      </Group>

      <Group title="Status rings" description="Add material-info, -success, -warning or -danger next to a material. It recolors that element's ring only: the card inside the first callout keeps the default ring.">
        <div className="grid grid-cols-2 gap-6 rounded-lg bg-secondary p-8">
          {STATUS_RINGS.map(({ className, title, text, utility }, i) => (
            <div key={utility} className={`flex flex-col gap-2 rounded-md p-4 ${className}`}>
              <span className="text-label-14-medium">{title}</span>
              <span className="text-body-13">{text}</span>
              <Utility>{utility}</Utility>
              {i === 0 ? (
                <div className="mt-1 flex flex-col gap-0.5 rounded-sm bg-primary px-3 py-2 text-primary material-small">
                  <span className="text-label-13-medium">Nested card</span>
                  <Utility>material-small</Utility>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Group>

      <Group title="Ring width" description="The ring is 1px. Add material-thin next to a material for a 0.5px hairline; it combines with a status ring.">
        <div className="grid grid-cols-3 gap-6 rounded-lg bg-secondary p-8">
          {RING_WIDTHS.map(({ className, utility }) => (
            <div key={utility} className={`flex flex-col gap-1 rounded-md bg-primary p-4 ${className}`}>
              <span className="text-label-14-medium">{utility.includes("thin") ? "Thin, 0.5px" : "Default, 1px"}</span>
              <Utility>{utility}</Utility>
            </div>
          ))}
        </div>
      </Group>
    </div>
  );
}

// Literal class names, so Tailwind sees them in source.
const RING_WIDTHS = [
  { className: "material-medium", utility: "material-medium" },
  { className: "material-medium material-thin", utility: "material-medium material-thin" },
  { className: "material-medium material-thin material-info", utility: "material-medium material-thin material-info" },
];

const STATUS_RINGS = [
  { className: "bg-info text-info material-small material-info", utility: "material-small material-info", title: "Claude is building", text: "Version 3 will be ready to review in a minute." },
  { className: "bg-success text-success material-small material-success", utility: "material-small material-success", title: "Approved", text: "Theo approved version 2. It's ready for handoff." },
  { className: "bg-warning text-warning material-small material-warning", utility: "material-small material-warning", title: "3 off-system", text: "Three frames use components outside the Slash app system." },
  { className: "bg-danger text-danger material-small material-danger", utility: "material-small material-danger", title: "Build failed", text: "The prototype didn't compile. Claude is looking at it." },
];

export function MotionSpecimen({ tokens }: { tokens: Named[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <div className="flex h-control-md items-center rounded-sm border border-tertiary px-3 transition hover:bg-muted">Hover: fast</div>
        <div className="flex h-control-md items-center rounded-sm border border-tertiary px-3 transition duration-(--duration-base) hover:bg-muted">
          Hover: base
        </div>
      </div>
      <Group title="Tokens">
        {tokens.map((t) => (
          <Row key={t.id} token={t} visual={<span className="size-2 rounded-full bg-inverse-primary" />} />
        ))}
      </Group>
    </div>
  );
}

const ICONS = [
  ["House", House],
  ["Rocket", Rocket],
  ["CreditCard", CreditCard],
  ["Globe", Globe],
  ["PaperPlaneTilt", PaperPlaneTilt],
  ["Coins", Coins],
  ["Receipt", Receipt],
  ["Flag", Flag],
  ["ChatCircle", ChatCircle],
  ["Sparkle", Sparkle],
  ["Link", LinkIcon],
  ["MagnifyingGlass", MagnifyingGlass],
  ["CaretUpDown", CaretUpDown],
  ["Plus", Plus],
] as const;

export function IconSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      <Group title="16px, the default">
        <div className="flex flex-wrap gap-2 pt-2">
          {ICONS.map(([name, Icon]) => (
            <div key={name} className="flex w-30 flex-col items-center gap-2 rounded-sm border border-divider-secondary py-3">
              <Icon className="size-icon-md" />
              <Meta>{name}</Meta>
            </div>
          ))}
        </div>
      </Group>
      <Group title="12px, in badges and next to small text">
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="flex h-5 items-center gap-1 rounded-sm bg-warning px-1.5 text-label-12-medium text-warning">
            <Flag className="size-icon-sm" weight="regular" />3 off-system
          </span>
          <span className="flex h-5 items-center gap-1 rounded-sm bg-info px-1.5 text-label-12-medium text-info">
            <Sparkle className="size-icon-sm" />
            Claude building
          </span>
          <span className="flex items-center gap-1.5 text-label-12-medium text-secondary">
            <span className="size-1.5 rounded-full bg-success-solid" />
            Claude
          </span>
          <span className="flex items-center gap-1.5 text-label-12-medium text-secondary">
            <span className="size-1.5 rounded-full bg-warning-solid" />
            Pending requests
          </span>
        </div>
      </Group>
    </div>
  );
}
