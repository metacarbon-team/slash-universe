// The color part of the foundations page: palette, semantic tokens in both
// themes, a small live UI in both themes, and WCAG contrast.

import type { Token } from "@slash-universe/internal-app";
import { Flag, House, Sparkle } from "@phosphor-icons/react/dist/ssr";

type Named = Token & { name: string };

const HUES = ["gray", "blue", "green", "orange", "red"] as const;
const ROLES = ["App bg", "Subtle bg", "Element", "Hover", "Selected", "Subtle border", "Border", "Strong border", "Solid", "Solid hover", "Text low", "Text high"];

// ---- contrast -------------------------------------------------------------

const channel = (h: string) => {
  const c = parseInt(h, 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => 0.2126 * channel(hex.slice(1, 3)) + 0.7152 * channel(hex.slice(3, 5)) + 0.0722 * channel(hex.slice(5, 7));
const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

function Ratio({ value, min = 4.5 }: { value: number; min?: number }) {
  return <span className={`font-mono text-code ${value < min ? "text-danger" : "text-secondary"}`}>{value.toFixed(1)}</span>;
}

// ---- pieces ---------------------------------------------------------------

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-code font-mono text-tertiary">{children}</span>;
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-small font-medium text-tertiary">{children}</h3>;
}

/** How a semantic token looks: a fill, text, a border or a line. */
function Sample({ token }: { token: Named }) {
  const v = `var(${token.cssVar})`;
  if (token.id.startsWith("color.content.") || token.id.endsWith(".content")) {
    const inverse = token.id.includes(".inverse.");
    return (
      <span className={`flex h-32 items-center justify-center rounded-xs border border-tertiary text-body font-semibold ${inverse ? "bg-inverse-primary" : "bg-primary"}`} style={{ color: v }}>
        Aa
      </span>
    );
  }
  if (token.id.startsWith("color.border.") || token.id.endsWith(".border")) {
    return <span className={`h-32 rounded-xs border-2 ${token.id.endsWith("inverse") ? "bg-inverse-primary" : "bg-primary"}`} style={{ borderColor: v }} />;
  }
  if (token.id.startsWith("color.divider.")) {
    return (
      <span className="flex h-32 items-center rounded-xs border border-tertiary bg-primary px-8">
        <span className="h-0 w-full border-t-2" style={{ borderColor: v }} />
      </span>
    );
  }
  if (token.id === "color.focus") {
    return (
      <span className="flex h-32 items-center justify-center rounded-xs border border-tertiary bg-primary">
        <span className="h-16 w-40 rounded-xs" style={{ outline: `2px solid ${v}`, outlineOffset: 2 }} />
      </span>
    );
  }
  return <span className="h-32 rounded-xs border border-tertiary" style={{ background: v }} />;
}

/** One semantic token: its sample in light and in dark, and what it points at. */
function SemanticRow({ token }: { token: Named }) {
  const dark = token.themes.dark;
  return (
    <div className="grid grid-cols-[200px_96px_96px_1fr] items-center gap-12 border-b border-divider-secondary py-8 last:border-b-0">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{token.name}</span>
        <code className="text-code text-secondary">{token.utility}</code>
      </div>
      <div className="flex flex-col gap-2">
        <Sample token={token} />
        <Meta>{token.aliasOf ?? token.css}</Meta>
      </div>
      <div className="flex flex-col gap-2">
        <div data-theme="dark" className="flex flex-col">
          <Sample token={token} />
        </div>
        <Meta>{dark?.aliasOf ?? dark?.css}</Meta>
      </div>
      <span className="text-small text-secondary">{token.description}</span>
    </div>
  );
}

function SemanticGroup({ title, tokens }: { title: string; tokens: Named[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[200px_96px_96px_1fr] gap-12">
        <Heading>{title}</Heading>
        <Meta>light</Meta>
        <Meta>dark</Meta>
      </div>
      <div className="flex flex-col">
        {tokens.map((t) => (
          <SemanticRow key={t.id} token={t} />
        ))}
      </div>
    </div>
  );
}

// ---- palette --------------------------------------------------------------

function Palette({ tokens }: { tokens: Named[] }) {
  const scale = (name: string) => tokens.filter((t) => t.id.startsWith(name + ".")).sort((a, b) => Number(a.id.split(".")[1]) - Number(b.id.split(".")[1]));
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-[96px_repeat(12,1fr)] gap-4">
        <span />
        {ROLES.map((role, i) => (
          <div key={role} className="flex flex-col">
            <Meta>{i + 1}</Meta>
            <span className="text-small text-tertiary">{role}</span>
          </div>
        ))}
      </div>
      {HUES.flatMap((hue) =>
        [hue, `${hue}-dark`].map((name) => (
          <div key={name} className="grid grid-cols-[96px_repeat(12,1fr)] items-center gap-4">
            <span className={name.endsWith("dark") ? "text-small text-tertiary" : "text-small font-medium"}>{name}</span>
            {scale(name).map((t) => (
              <span
                key={t.id}
                title={`${t.id}\n${t.oklch}\n${t.css}`}
                className="h-36 rounded-xs"
                style={{ background: `var(${t.cssVar})`, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.06)" }}
              />
            ))}
          </div>
        )),
      )}
      <span className="text-small text-tertiary">Hover a swatch for its OKLCH value and hex fallback.</span>
    </div>
  );
}

// ---- a small live UI, to judge both themes at a glance ----------------------

function MiniUi({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme === "dark" ? "dark" : undefined} className="flex flex-col gap-6 rounded-sm bg-secondary p-6">
      <div className="flex flex-col rounded-sm border border-tertiary bg-primary">
        <div className="flex h-header items-center gap-8 px-16">
          <span className="text-title text-primary">Canvases</span>
          <span className="text-tertiary">4</span>
          <span className="ml-auto flex h-control-md items-center rounded-sm bg-inverse-primary px-12 font-medium text-inverse-primary">Invite</span>
        </div>
        <div className="flex h-table-head items-center gap-20 border-y border-divider-primary bg-tertiary px-16 text-small font-medium text-tertiary">
          <span className="flex-1">Canvas</span>
          <span className="w-80">Area</span>
        </div>
        {[
          { title: "Submission policy", key: "DES-865", desc: "Collect what the card policy needs.", area: "Expenses", hover: true, badges: true },
          { title: "Fund envelope", key: "DES-850", desc: "Move money between accounts.", area: "Global USD", selected: true },
          { title: "Merchant controls", key: "DES-842", desc: "Block merchant categories.", area: "Cards" },
        ].map((row) => (
          <div
            key={row.key}
            className={`flex h-row-lg items-center gap-20 border-b border-divider-secondary px-16 last:border-b-0 ${row.hover ? "bg-muted" : ""} ${row.selected ? "bg-selected" : ""}`}
          >
            <span className="flex size-tile shrink-0 items-center justify-center rounded-md bg-tertiary text-secondary">
              <House className="size-icon-md" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex min-w-0 items-baseline gap-8 overflow-hidden whitespace-nowrap">
                <span className="font-medium text-primary">{row.title}</span>
                <span className="text-small text-tertiary">{row.key}</span>
                {row.badges ? (
                  <>
                    <span className="flex h-18 shrink-0 items-center gap-4 self-center rounded-sm border border-warning bg-warning px-6 text-small font-medium text-warning">
                      <Flag className="size-icon-sm" />3 off-system
                    </span>
                    <span className="flex h-18 shrink-0 items-center gap-4 self-center rounded-sm border border-info bg-info px-6 text-small font-medium text-info">
                      <Sparkle className="size-icon-sm" />
                      Building
                    </span>
                  </>
                ) : null}
              </div>
              <span className="truncate text-secondary">{row.desc}</span>
            </div>
            <span className="w-80">
              <span className="rounded-sm border border-tertiary px-6 text-small text-secondary">{row.area}</span>
            </span>
          </div>
        ))}
        <div className="flex items-center gap-12 px-16 py-12 text-small">
          <span className="flex items-center gap-6 text-secondary">
            <span className="size-6 rounded-full bg-success-solid" />
            Claude
          </span>
          <span className="flex items-center gap-6 text-secondary">
            <span className="size-6 rounded-full bg-warning-solid" />
            Pending
          </span>
          <span className="text-success">Approved</span>
          <span className="text-danger">Remove</span>
          <span className="text-disabled">Disabled</span>
          <span className="ml-auto flex h-control-md items-center rounded-sm border border-secondary bg-primary px-12 text-body text-tertiary">Search</span>
        </div>
      </div>
    </div>
  );
}

// ---- contrast table ---------------------------------------------------------

function Contrast({ tokens }: { tokens: Named[] }) {
  const byId = new Map(tokens.map((t) => [t.id, t]));
  const hex = (id: string, theme: "light" | "dark") => {
    const t = byId.get(id)!;
    return theme === "dark" ? t.themes.dark.css : t.css;
  };
  const bgs = ["color.bg.primary", "color.bg.secondary", "color.bg.tertiary", "color.bg.muted", "color.bg.selected"];
  const content = ["color.content.primary", "color.content.secondary", "color.content.tertiary"];
  const status = ["info", "success", "warning", "danger"];
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col">
        <div className="grid grid-cols-[200px_repeat(5,1fr)] gap-12 border-b border-divider-primary pb-6 text-small font-medium text-tertiary">
          <span>Content on background</span>
          {bgs.map((b) => (
            <span key={b}>{byId.get(b)?.name.replace("Background ", "")}</span>
          ))}
        </div>
        {content.map((c) => (
          <div key={c} className="grid grid-cols-[200px_repeat(5,1fr)] gap-12 border-b border-divider-secondary py-6 last:border-b-0">
            <span>{byId.get(c)?.name.replace("Content ", "")}</span>
            {bgs.map((b) => (
              <span key={b} className="flex gap-8">
                <Ratio value={ratio(hex(c, "light"), hex(b, "light"))} />
                <span className="text-tertiary">·</span>
                <Ratio value={ratio(hex(c, "dark"), hex(b, "dark"))} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-col">
        <div className="grid grid-cols-[200px_repeat(5,1fr)] gap-12 border-b border-divider-primary pb-6 text-small font-medium text-tertiary">
          <span>Status content on</span>
          <span>Primary</span>
          <span>Its own background</span>
          <span>Solid on primary (3:1)</span>
        </div>
        {status.map((s) => (
          <div key={s} className="grid grid-cols-[200px_repeat(5,1fr)] gap-12 border-b border-divider-secondary py-6 last:border-b-0">
            <span className="capitalize">{s}</span>
            {[
              [`color.status.${s}.content`, "color.bg.primary", 4.5],
              [`color.status.${s}.content`, `color.status.${s}.bg`, 4.5],
              [`color.status.${s}.solid`, "color.bg.primary", 3],
            ].map(([a, b, min]) => (
              <span key={`${a}${b}`} className="flex gap-8">
                <Ratio value={ratio(hex(a as string, "light"), hex(b as string, "light"))} min={min as number} />
                <span className="text-tertiary">·</span>
                <Ratio value={ratio(hex(a as string, "dark"), hex(b as string, "dark"))} min={min as number} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <span className="text-small text-tertiary">WCAG 2 contrast, light · dark. Red means under 4.5:1 for text or 3:1 for a solid dot.</span>
    </div>
  );
}

// ---- the whole specimen -----------------------------------------------------

export function ColorSpecimen({ tokens }: { tokens: Named[] }) {
  const pick = (prefix: string) => tokens.filter((t) => !t.palette && t.id.startsWith(prefix));
  const palette = tokens.filter((t) => t.palette);
  return (
    <div className="flex flex-col gap-40">
      <div className="flex flex-col gap-12">
        <Heading>Base palette: 12 steps, light and dark</Heading>
        <Palette tokens={palette} />
      </div>
      <div className="flex flex-col gap-12">
        <Heading>Both themes, live</Heading>
        <div className="grid grid-cols-2 gap-16">
          <MiniUi theme="light" />
          <MiniUi theme="dark" />
        </div>
      </div>
      <SemanticGroup title="Backgrounds" tokens={pick("color.bg.")} />
      <SemanticGroup title="Content" tokens={pick("color.content.")} />
      <SemanticGroup title="Borders" tokens={pick("color.border.")} />
      <SemanticGroup title="Dividers" tokens={pick("color.divider.")} />
      <SemanticGroup title="Status" tokens={pick("color.status.")} />
      <SemanticGroup title="Focus and selection" tokens={[...pick("color.focus"), ...pick("color.selection")]} />
      <div className="flex flex-col gap-12">
        <Heading>Contrast</Heading>
        <Contrast tokens={tokens} />
      </div>
    </div>
  );
}
