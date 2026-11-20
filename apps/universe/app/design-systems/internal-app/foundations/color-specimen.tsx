// The color part of the foundations page: palette, semantic tokens, a small
// live UI and WCAG contrast, all for the theme picked in the page header.

import type { Token } from "@slash-universe/internal-app";
import { Flag, House, Sparkle } from "@phosphor-icons/react/dist/ssr";

type Named = Token & { name: string };

const HUES = ["gray", "blue", "green", "orange", "red"] as const;
const ROLES = ["App bg", "Subtle bg", "Element", "Hover", "Selected", "Subtle border", "Border", "Strong border", "Solid", "Solid hover", "Text low", "Text high"];

// ---- theme-aware text: both values render, CSS shows the current theme's ---

function Themed({ light, dark }: { light: React.ReactNode; dark: React.ReactNode }) {
  return (
    <>
      <span className="dark:hidden">{light}</span>
      <span className="hidden dark:inline">{dark}</span>
    </>
  );
}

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

function Ratio({ value, min }: { value: number; min: number }) {
  return <span className={`text-mono-label-12 ${value < min ? "text-danger" : "text-secondary"}`}>{value.toFixed(1)}</span>;
}

// ---- pieces ---------------------------------------------------------------

function Meta({ children }: { children: React.ReactNode }) {
  return <span className="text-mono-label-12 text-tertiary">{children}</span>;
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-label-12-medium text-tertiary">{children}</h3>;
}

/** How a semantic token looks: a fill, text, a border or a line. */
function Sample({ token }: { token: Named }) {
  const v = `var(${token.cssVar})`;
  if (token.id.startsWith("color.code.")) {
    return (
      <span className="flex h-8 items-center justify-center rounded-xs bg-secondary text-mono-label-13" style={{ color: v }}>
        {"{ }"}
      </span>
    );
  }
  if (token.id.startsWith("color.content.")) {
    const inverse = token.id.includes(".inverse.");
    return (
      <span className={`flex h-8 items-center justify-center rounded-xs border border-tertiary text-label-14-semibold ${inverse ? "bg-inverse-primary" : "bg-primary"}`} style={{ color: v }}>
        Aa
      </span>
    );
  }
  if (token.id.startsWith("color.border.")) {
    return <span className={`h-8 rounded-xs border-2 ${token.id.endsWith("inverse") ? "bg-inverse-primary" : "bg-primary"}`} style={{ borderColor: v }} />;
  }
  if (token.id.startsWith("color.divider.")) {
    return (
      <span className="flex h-8 items-center rounded-xs border border-tertiary bg-primary px-2">
        <span className="h-0 w-full border-t-2" style={{ borderColor: v }} />
      </span>
    );
  }
  if (token.id.startsWith("color.ring.")) {
    return (
      <span className="flex h-8 items-center justify-center rounded-xs bg-secondary">
        <span className="h-4 w-10 rounded-xs bg-primary" style={{ boxShadow: `0 0 0 1px ${v}` }} />
      </span>
    );
  }
  if (token.id === "color.focus") {
    return (
      <span className="flex h-8 items-center justify-center rounded-xs border border-tertiary bg-primary">
        <span className="h-4 w-10 rounded-xs" style={{ outline: `2px solid ${v}`, outlineOffset: 2 }} />
      </span>
    );
  }
  return <span className="h-8 rounded-xs border border-tertiary" style={{ background: v }} />;
}

function SemanticRow({ token }: { token: Named }) {
  const dark = token.themes.dark;
  return (
    <div className="grid grid-cols-[200px_96px_120px_1fr] items-center gap-4 border-b border-divider-secondary py-2 last:border-b-0">
      <div className="flex min-w-0 flex-col">
        <span className="text-label-14-medium">{token.name}</span>
        <code className="text-mono-label-12 text-secondary">{token.utility}</code>
      </div>
      <Sample token={token} />
      <Meta>
        <Themed light={token.aliasOf ?? token.css} dark={dark?.aliasOf ?? dark?.css} />
      </Meta>
      <span className="text-body-12 text-secondary">{token.description}</span>
    </div>
  );
}

function SemanticGroup({ title, tokens }: { title: string; tokens: Named[] }) {
  return (
    <div className="flex flex-col gap-1">
      <Heading>{title}</Heading>
      <div className="flex flex-col">
        {tokens.map((t) => (
          <SemanticRow key={t.id} token={t} />
        ))}
      </div>
    </div>
  );
}

// ---- palette: the version the current theme uses ---------------------------

function PaletteRows({ tokens, suffix, className }: { tokens: Named[]; suffix: "" | "-dark"; className: string }) {
  const scale = (name: string) =>
    tokens.filter((t) => t.id.startsWith(name + ".")).sort((a, b) => Number(a.id.split(".")[1]) - Number(b.id.split(".")[1]));
  return (
    <div className={`${className} flex-col gap-2`}>
      {HUES.map((hue) => (
        <div key={hue} className="grid grid-cols-[96px_repeat(12,1fr)] items-center gap-1">
          <span className="text-label-12-medium">{hue}</span>
          {scale(hue + suffix).map((t) => (
            <span
              key={t.id}
              title={`${t.id}\n${t.oklch}\n${t.css}`}
              className="h-9 rounded-xs border border-tertiary"
              style={{ background: `var(${t.cssVar})` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Palette({ tokens }: { tokens: Named[] }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[96px_repeat(12,1fr)] gap-1">
        <span />
        {ROLES.map((role, i) => (
          <div key={role} className="flex flex-col">
            <Meta>{i + 1}</Meta>
            <span className="text-label-12 text-tertiary">{role}</span>
          </div>
        ))}
      </div>
      <PaletteRows tokens={tokens} suffix="" className="flex dark:hidden" />
      <PaletteRows tokens={tokens} suffix="-dark" className="hidden dark:flex" />
      <span className="text-label-12 text-tertiary">
        Showing the <Themed light="light" dark="dark" /> version. Hover a swatch for its OKLCH value and hex fallback.
      </span>
    </div>
  );
}

// ---- a small live UI --------------------------------------------------------

function MiniUi() {
  return (
    <div className="flex flex-col rounded-md bg-secondary p-1.5">
      <div className="flex flex-col rounded-sm bg-primary material-small">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <span className="text-heading-18-semibold">Canvases</span>
          <span className="text-tertiary">4</span>
          <span className="ml-auto flex h-control-md items-center rounded-sm border border-secondary bg-primary px-3 text-tertiary">Search canvases</span>
          <span className="flex h-control-md items-center rounded-sm bg-inverse-primary px-3 text-label-14-medium text-inverse-primary">Invite</span>
        </div>
        <div className="flex items-center gap-5 border-y border-divider-primary bg-tertiary px-4 py-2 text-label-12-medium text-tertiary">
          <span className="w-8" />
          <span className="flex-1">Canvas</span>
          <span className="w-30">Area</span>
          <span className="w-30">Status</span>
        </div>
        {[
          { title: "Submission policy", key: "DES-865", desc: "Collect what the card policy needs and remind people until it's in.", area: "Expenses", hover: true, status: "warning" },
          { title: "Fund envelope", key: "DES-850", desc: "Move money between accounts with a clear, foldable summary.", area: "Global USD", selected: true, status: "info" },
          { title: "Merchant controls", key: "DES-842", desc: "Block or allow merchant categories for each card group.", area: "Cards", status: "success" },
          { title: "Receipts inbox", key: "DES-829", desc: "Forward receipts by email and match them to transactions.", area: "Expenses", status: "danger" },
        ].map((row) => (
          <div
            key={row.key}
            className={`flex items-center gap-5 border-b border-divider-secondary px-4 py-2 last:border-b-0 ${row.hover ? "bg-muted" : ""} ${row.selected ? "bg-selected" : ""}`}
          >
            <span className="flex size-avatar-md shrink-0 items-center justify-center rounded-md bg-tertiary text-secondary">
              <House className="size-icon-md" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="text-label-14-medium">{row.title}</span>
                <span className="text-label-12 text-tertiary">{row.key}</span>
              </div>
              <span className="truncate text-secondary">{row.desc}</span>
            </div>
            <span className="w-30">
              <span className="rounded-sm border border-tertiary px-1.5 text-label-12 text-secondary">{row.area}</span>
            </span>
            <span className="w-30">
              {row.status === "warning" ? (
                <span className="inline-flex h-5 items-center gap-1 rounded-sm border border-warning bg-warning px-1.5 text-label-12-medium text-warning">
                  <Flag className="size-icon-sm" />3 off-system
                </span>
              ) : row.status === "info" ? (
                <span className="inline-flex h-5 items-center gap-1 rounded-sm border border-info bg-info px-1.5 text-label-12-medium text-info">
                  <Sparkle className="size-icon-sm" />
                  Building
                </span>
              ) : row.status === "success" ? (
                <span className="inline-flex h-5 items-center rounded-sm border border-success bg-success px-1.5 text-label-12-medium text-success">Approved</span>
              ) : (
                <span className="inline-flex h-5 items-center rounded-sm border border-danger bg-danger px-1.5 text-label-12-medium text-danger">Changes</span>
              )}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-4 border-t border-divider-primary px-4 py-3 text-label-12">
          <span className="flex items-center gap-1.5 text-secondary">
            <span className="size-1.5 rounded-full bg-success-solid" />
            Claude connected
          </span>
          <span className="flex items-center gap-1.5 text-secondary">
            <span className="size-1.5 rounded-full bg-warning-solid" />
            Pending requests 3
          </span>
          <span className="flex items-center gap-1.5 text-secondary">
            <span className="size-1.5 rounded-full bg-info-solid" />
            Building
          </span>
          <span className="text-disabled">Disabled</span>
          <span className="ml-auto text-label-14-medium text-danger">Remove</span>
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
  const cell = (a: string, b: string, min: number) => (
    <Themed light={<Ratio value={ratio(hex(a, "light"), hex(b, "light"))} min={min} />} dark={<Ratio value={ratio(hex(a, "dark"), hex(b, "dark"))} min={min} />} />
  );
  const bgs = ["color.bg.primary", "color.bg.secondary", "color.bg.tertiary", "color.bg.muted", "color.bg.selected"];
  const content = ["color.content.primary", "color.content.secondary", "color.content.tertiary"];
  const statuses = ["info", "success", "warning", "danger"];
  const head = "grid grid-cols-[200px_repeat(5,1fr)] gap-3 border-b border-divider-primary pb-1.5 text-label-12-medium text-tertiary";
  const row = "grid grid-cols-[200px_repeat(5,1fr)] gap-3 border-b border-divider-secondary py-1.5 last:border-b-0";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        <div className={head}>
          <span>Content on background</span>
          {bgs.map((b) => (
            <span key={b}>{b.split(".").pop()}</span>
          ))}
        </div>
        {content.map((c) => (
          <div key={c} className={row}>
            <span>{c.split(".").pop()}</span>
            {bgs.map((b) => (
              <span key={b}>{cell(c, b, 4.5)}</span>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-col">
        <div className={head}>
          <span>Status</span>
          <span>Content on primary</span>
          <span>Content on its bg</span>
          <span>Solid on primary</span>
        </div>
        {statuses.map((s) => (
          <div key={s} className={row}>
            <span>{s}</span>
            <span>{cell(`color.content.${s}`, "color.bg.primary", 4.5)}</span>
            <span>{cell(`color.content.${s}`, `color.bg.${s}`, 4.5)}</span>
            <span>{cell(`color.bg.${s}-solid`, "color.bg.primary", 3)}</span>
          </div>
        ))}
      </div>
      <span className="text-label-12 text-tertiary">
        WCAG 2 contrast in the <Themed light="light" dark="dark" /> theme. Red is under 4.5:1 for text, or 3:1 for a solid.
      </span>
    </div>
  );
}

// ---- the whole specimen -----------------------------------------------------

export function ColorSpecimen({ tokens }: { tokens: Named[] }) {
  const pick = (prefix: string) => tokens.filter((t) => !t.palette && t.id.startsWith(prefix));
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <Heading>Base palette</Heading>
        <Palette tokens={tokens.filter((t) => t.palette)} />
      </div>
      <div className="flex flex-col gap-3">
        <Heading>In use</Heading>
        <MiniUi />
      </div>
      <SemanticGroup title="Backgrounds" tokens={pick("color.bg.")} />
      <SemanticGroup title="Content" tokens={pick("color.content.")} />
      <SemanticGroup title="Borders" tokens={pick("color.border.")} />
      <SemanticGroup title="Dividers" tokens={pick("color.divider.")} />
      <SemanticGroup title="Material rings" tokens={pick("color.ring.")} />
      <SemanticGroup title="Focus and selection" tokens={[...pick("color.focus"), ...pick("color.selection")]} />
      <SemanticGroup title="Code, inside code blocks only" tokens={pick("color.code.")} />
      <div className="flex flex-col gap-3">
        <Heading>Contrast</Heading>
        <Contrast tokens={tokens} />
      </div>
    </div>
  );
}
