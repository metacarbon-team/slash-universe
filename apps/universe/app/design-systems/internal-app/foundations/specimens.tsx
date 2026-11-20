// Specimens for the Internal app foundations page. Each one renders tokens with
// the real Tailwind utilities, so what you see is what components get.

import type { Token } from "@slash-universe/internal-app";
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

type Named = Token & { name: string };

// Literal class names, so Tailwind sees them in source.
const TYPE_CLASS: Record<string, string> = {
  "type.display": "text-display",
  "type.heading": "text-heading",
  "type.title": "text-title",
  "type.lead": "text-lead",
  "type.body": "text-body",
  "type.label": "text-label",
  "type.small": "text-small",
  "type.micro": "text-micro",
  "type.initials": "text-initials",
  "type.code": "text-code font-mono",
  "type.code-block": "text-code-block font-mono",
};

const TYPE_SAMPLE: Record<string, string> = {
  "type.display": "Button",
  "type.heading": "Guidelines",
  "type.title": "Canvases",
  "type.lead": "Starts an action. One primary per view, labelled with the result it gives.",
  "type.body": "Collect what the card policy needs and remind people until it's in.",
  "type.label": "Needs review",
  "type.small": "DES-865 · changed Oct 28",
  "type.micro": "⌘ K",
  "type.initials": "MC",
  "type.code": "import { Button } from \"@slash-universe/internal-app\"",
  "type.code-block": "kind: component\nid: button\nstatus: experimental",
};

const RADIUS_CLASS: Record<string, string> = {
  "radius.xs": "rounded-xs",
  "radius.sm": "rounded-sm",
  "radius.md": "rounded-md",
  "radius.full": "rounded-full",
};

const SHADOW_CLASS: Record<string, string> = {
  "shadow.raised": "shadow-raised",
  "shadow.popover": "shadow-popover",
  "shadow.dialog": "shadow-dialog",
};

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-code font-mono text-tertiary">{children}</span>;
}

function Utility({ children }: { children: React.ReactNode }) {
  return <code className="text-code text-secondary">{children}</code>;
}

/** A row in a token table: visual, name and utility, value, description. */
function Row({ visual, token }: { visual: React.ReactNode; token: Named }) {
  return (
    <div className="grid grid-cols-[40px_200px_160px_1fr] items-center gap-16 border-b border-divider py-10 last:border-b-0">
      <div className="flex items-center">{visual}</div>
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{token.name}</span>
        <Utility>{token.utility}</Utility>
      </div>
      <div className="flex min-w-0 flex-col">
        <Meta>{token.css}</Meta>
        {token.aliasOf ? <Meta>{token.aliasOf}</Meta> : null}
      </div>
      <span className="text-small text-secondary">{token.description}</span>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-small font-medium text-tertiary">{title}</h3>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

const swatch = "size-28 rounded-xs border border-default";

export function ColorSpecimen({ tokens }: { tokens: Named[] }) {
  const pick = (prefix: string) => tokens.filter((t) => t.id.startsWith(prefix));
  const palette = tokens.filter((t) => /^(gray|amber|green|red)\./.test(t.id));
  return (
    <div className="flex flex-col gap-24">
      <Group title="Backgrounds">
        {pick("color.bg.").map((t) => (
          <Row key={t.id} token={t} visual={<span className={swatch} style={{ background: `var(${t.cssVar})` }} />} />
        ))}
      </Group>
      <Group title="Text">
        {pick("color.text.").map((t) => (
          <Row
            key={t.id}
            token={t}
            visual={
              <span
                className={`${swatch} flex items-center justify-center text-body font-semibold`}
                style={{ color: `var(${t.cssVar})`, background: t.id.endsWith("inverse") ? "var(--background-color-inverse)" : undefined }}
              >
                Aa
              </span>
            }
          />
        ))}
      </Group>
      <Group title="Borders">
        {pick("color.border.").map((t) => (
          <Row key={t.id} token={t} visual={<span className="size-28 rounded-xs border-2 bg-surface" style={{ borderColor: `var(${t.cssVar})` }} />} />
        ))}
      </Group>
      <Group title="Status">
        {pick("color.status.").map((t) => (
          <Row key={t.id} token={t} visual={<span className={swatch} style={{ background: `var(${t.cssVar})` }} />} />
        ))}
      </Group>
      <Group title="Focus and selection">
        {[...pick("color.focus"), ...pick("color.selection")].map((t) => (
          <Row key={t.id} token={t} visual={<span className={swatch} style={{ background: `var(${t.cssVar})` }} />} />
        ))}
      </Group>
      <Group title="Palette, not used directly">
        <div className="flex flex-wrap gap-8 pt-8">
          {palette.map((t) => (
            <div key={t.id} className="flex w-72 flex-col gap-4">
              <span className="h-40 rounded-xs border border-default" style={{ background: t.css }} />
              <Meta>{t.id}</Meta>
              <Meta>{t.css}</Meta>
            </div>
          ))}
        </div>
      </Group>
    </div>
  );
}

type TypeValue = { fontSize: { value: number }; lineHeight: number; fontWeight: number; fontFamily: string[] };

export function TypeSpecimen({ tokens }: { tokens: Named[] }) {
  const families = tokens.filter((t) => t.id.startsWith("font.family."));
  const weights = tokens.filter((t) => t.id.startsWith("font.weight."));
  const styles = tokens.filter((t) => t.id.startsWith("type."));
  return (
    <div className="flex flex-col gap-24">
      <Group title="Families">
        {families.map((t) => (
          <Row key={t.id} token={t} visual={<span className={`text-title ${t.id.endsWith("mono") ? "font-mono" : "font-sans"}`}>Aa</span>} />
        ))}
      </Group>
      <Group title="Weights">
        {weights.map((t) => (
          <Row key={t.id} token={t} visual={<span className="text-title" style={{ fontWeight: Number(t.css) }}>Aa</span>} />
        ))}
      </Group>
      <Group title="Text styles">
        {styles.map((t) => {
          const v = t.value as TypeValue;
          return (
            <div key={t.id} className="grid grid-cols-[1fr_240px] items-baseline gap-24 border-b border-divider py-16 last:border-b-0">
              <div className={`${TYPE_CLASS[t.id]} whitespace-pre-wrap`}>{TYPE_SAMPLE[t.id]}</div>
              <div className="flex flex-col">
                <span className="font-medium">{t.name}</span>
                <Utility>{t.utility}</Utility>
                <Meta>
                  {v.fontSize.value} / {Math.round(v.fontSize.value * v.lineHeight)} · {v.fontWeight}
                </Meta>
              </div>
            </div>
          );
        })}
      </Group>
    </div>
  );
}

export function SpaceSpecimen({ tokens }: { tokens: Named[] }) {
  const scale = tokens.filter((t) => t.id.startsWith("space.scale."));
  return (
    <Group title="Scale">
      {scale.map((t) => {
        const step = t.id.split(".").pop();
        return (
          <div key={t.id} className="grid grid-cols-[40px_120px_1fr] items-center gap-16 border-b border-divider py-8 last:border-b-0">
            <Meta>{step}</Meta>
            <div className="flex h-16 items-center">
              <span className="h-16 bg-inverse" style={{ width: `${step}px` }} />
            </div>
            <span className="text-small text-secondary">{t.description ?? "None."}</span>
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
            <span className="rounded-xs border border-default bg-selected" style={{ width: px, height: px }} />
          ) : kind === "h" ? (
            <span className="w-120 rounded-xs border border-default bg-selected" style={{ height: px }} />
          ) : (
            <span className="h-8 rounded-xs bg-inverse" style={{ width: px }} />
          );
        return (
          <div key={t.id} className="grid grid-cols-[200px_520px_1fr] items-center gap-16 border-b border-divider py-10 last:border-b-0">
            <div className="flex flex-col">
              <span className="font-medium">{t.name}</span>
              <Utility>{t.utility}</Utility>
            </div>
            <div className="flex items-center">{visual}</div>
            <div className="flex flex-col">
              <Meta>{t.css}</Meta>
              <span className="text-small text-secondary">{t.description}</span>
            </div>
          </div>
        );
      })}
    </Group>
  );
}

export function RadiusSpecimen({ tokens }: { tokens: Named[] }) {
  return (
    <div className="flex flex-wrap gap-24">
      {tokens.map((t) => (
        <div key={t.id} className="flex w-160 flex-col gap-8">
          <span className={`size-64 border border-default bg-selected ${RADIUS_CLASS[t.id]}`} />
          <span className="font-medium">{t.name}</span>
          <Utility>{t.utility}</Utility>
          <Meta>{t.css}</Meta>
          <span className="text-small text-secondary">{t.description}</span>
        </div>
      ))}
    </div>
  );
}

export function ShadowSpecimen({ tokens }: { tokens: Named[] }) {
  return (
    <div className="flex flex-wrap gap-24 rounded-sm bg-canvas p-32">
      {tokens.map((t) => (
        <div key={t.id} className={`flex w-200 flex-col gap-4 rounded-sm border border-default bg-surface p-16 ${SHADOW_CLASS[t.id]}`}>
          <span className="font-medium">{t.name}</span>
          <Utility>{t.utility}</Utility>
          <span className="text-small text-secondary">{t.description}</span>
        </div>
      ))}
    </div>
  );
}

export function MotionSpecimen({ tokens }: { tokens: Named[] }) {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex gap-16">
        <div className="flex h-control-md items-center rounded-sm border border-default px-12 transition hover:bg-emphasis">
          Hover: fast
        </div>
        <div className="flex h-control-md items-center rounded-sm border border-default px-12 transition duration-(--duration-base) hover:bg-emphasis">
          Hover: base
        </div>
      </div>
      <Group title="Tokens">
        {tokens.map((t) => (
          <Row key={t.id} token={t} visual={<span className="size-8 rounded-full bg-inverse" />} />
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
    <div className="flex flex-col gap-24">
      <Group title="16px, the default">
        <div className="flex flex-wrap gap-8 pt-8">
          {ICONS.map(([name, Icon]) => (
            <div key={name} className="flex w-120 flex-col items-center gap-8 rounded-sm border border-divider py-12">
              <Icon className="size-icon-md" />
              <Meta>{name}</Meta>
            </div>
          ))}
        </div>
      </Group>
      <Group title="12px, in badges and next to small text">
        <div className="flex flex-wrap items-center gap-8 pt-8">
          <span className="flex h-18 items-center gap-4 rounded-sm bg-warning-surface px-6 text-small font-medium text-warning-ink">
            <Flag className="size-icon-sm text-warning-icon" weight="regular" />3 off-system
          </span>
          <span className="flex h-18 items-center gap-4 rounded-sm bg-emphasis px-6 text-small font-medium">
            <Sparkle className="size-icon-sm" />
            Claude building
          </span>
          <span className="flex items-center gap-6 text-small font-medium text-secondary">
            <span className="size-6 rounded-full bg-success" />
            Claude
          </span>
          <span className="flex items-center gap-6 text-small font-medium text-secondary">
            <span className="size-6 rounded-full bg-warning" />
            Pending requests
          </span>
        </div>
      </Group>
    </div>
  );
}
