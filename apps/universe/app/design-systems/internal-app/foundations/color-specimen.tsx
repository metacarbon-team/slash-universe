// The color tokens: the base palette as a grid, each group of semantic tokens as a table, then
// WCAG contrast, all for the theme picked in the page header. A small screen in these colors and
// the other examples are canvases, in examples.tsx.

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, type Token } from "@slash-universe/internal-app";
import { Part } from "../_review/entry";
import { TokenTable } from "./token-table";

type Named = Token & { name: string };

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

/** A ratio, in red when it's under the minimum: a failed check is a state. */
function Ratio({ value, min }: { value: number; min: number }) {
  return <span className={`text-mono-label-13 ${value < min ? "text-danger" : "text-secondary"}`}>{value.toFixed(1)}</span>;
}

// ---- samples ----------------------------------------------------------------

/** How a semantic token looks: a fill, text, a border or a line. */
function Sample({ token }: { token: Named }) {
  const v = `var(${token.cssVar})`;
  if (token.id.startsWith("color.code.")) {
    return (
      <span className="flex h-8 w-full items-center justify-center rounded-xs bg-secondary text-mono-label-13" style={{ color: v }}>
        {"{ }"}
      </span>
    );
  }
  if (token.id.startsWith("color.content.")) {
    const inverse = token.id.includes(".inverse.");
    const solid = token.id.endsWith("on-solid");
    return (
      <span
        className={`flex h-8 w-full items-center justify-center rounded-xs text-label-14-semibold ${inverse ? "bg-inverse-primary" : solid ? "bg-danger-bold" : "bg-primary material-small"}`}
        style={{ color: v }}
      >
        Aa
      </span>
    );
  }
  if (token.id.startsWith("color.border.")) {
    return <span className={`h-8 w-full rounded-xs border-2 ${token.id.endsWith("inverse") ? "bg-inverse-primary" : "bg-primary"}`} style={{ borderColor: v }} />;
  }
  if (token.id.startsWith("color.divider.")) {
    return (
      <span className="flex h-8 w-full items-center rounded-xs bg-primary px-2 material-small">
        <span className="h-0 w-full border-t-2" style={{ borderColor: v }} />
      </span>
    );
  }
  if (token.id.startsWith("color.ring.")) {
    return (
      <span className="flex h-8 w-full items-center justify-center rounded-xs bg-secondary">
        <span className="h-4 w-10 rounded-xs bg-primary" style={{ boxShadow: `0 0 0 1px ${v}` }} />
      </span>
    );
  }
  if (token.id === "color.focus") {
    return (
      <span className="flex h-8 w-full items-center justify-center rounded-xs bg-primary material-small">
        <span className="h-4 w-10 rounded-xs" style={{ outline: `2px solid ${v}`, outlineOffset: 2 }} />
      </span>
    );
  }
  return <span className="h-8 w-full rounded-xs material-small" style={{ background: v }} />;
}

/** A group of semantic tokens: a sample, the utility, the palette step it points at in this theme, and its use. */
function Semantic({ id, title, description, tokens }: { id: string; title: string; description?: string; tokens: Named[] }) {
  return (
    <Part id={id} title={title} description={description}>
      <TokenTable
        label={title}
        highlightRows
        rows={tokens.map((t) => ({
          id: t.id,
          name: t.name,
          utility: t.utility ?? undefined,
          value: <Themed light={t.aliasOf ?? t.css} dark={t.themes.dark?.aliasOf ?? t.themes.dark?.css} />,
          use: t.description ?? undefined,
          sample: (
            <span className="flex w-16 shrink-0 items-center">
              <Sample token={t} />
            </span>
          ),
        }))}
      />
    </Part>
  );
}

// ---- contrast tables ---------------------------------------------------------

const BACKGROUNDS = ["primary", "secondary", "tertiary", "muted", "selected"];
const CONTENT = ["primary", "secondary", "tertiary"];
const STATUSES = ["info", "success", "warning", "danger"];

function Contrast({ tokens }: { tokens: Named[] }) {
  const byId = new Map(tokens.map((t) => [t.id, t]));
  const hex = (id: string, theme: "light" | "dark") => {
    const t = byId.get(id)!;
    return theme === "dark" ? t.themes.dark.css : t.css;
  };
  const cell = (a: string, b: string, min: number) => (
    <Themed light={<Ratio value={ratio(hex(a, "light"), hex(b, "light"))} min={min} />} dark={<Ratio value={ratio(hex(a, "dark"), hex(b, "dark"))} min={min} />} />
  );
  return (
    <Part
      id="contrast"
      title="Contrast"
      description="WCAG 2 contrast in the current theme. Red is under 4.5:1 for text, or 3:1 for a solid. Tertiary passes on primary and secondary only, which is why it's for meta."
    >
      <div className="flex flex-col gap-4">
        <Table aria-label="Content on backgrounds" frame columnDividers>
          <TableHeader muted>
            <TableColumn isRowHeader nowrap>
              Content on background
            </TableColumn>
            {BACKGROUNDS.map((b) => (
              <TableColumn key={b} align="end">
                {b}
              </TableColumn>
            ))}
          </TableHeader>
          <TableBody>
            {CONTENT.map((c) => (
              <TableRow key={c} id={c}>
                <TableCell className="text-mono-label-13">text-{c}</TableCell>
                {BACKGROUNDS.map((b) => (
                  <TableCell key={b}>{cell(`color.content.${c}`, `color.bg.${b}`, 4.5)}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Table aria-label="Status contrast" frame columnDividers>
          <TableHeader muted>
            <TableColumn isRowHeader nowrap>
              Status
            </TableColumn>
            <TableColumn align="end">Content on primary</TableColumn>
            <TableColumn align="end">Content on its background</TableColumn>
            <TableColumn align="end">Solid on primary</TableColumn>
          </TableHeader>
          <TableBody>
            {STATUSES.map((s) => (
              <TableRow key={s} id={s}>
                <TableCell className="text-mono-label-13">{s}</TableCell>
                <TableCell>{cell(`color.content.${s}`, "color.bg.primary", 4.5)}</TableCell>
                <TableCell>{cell(`color.content.${s}`, `color.bg.${s}`, 4.5)}</TableCell>
                <TableCell>{cell(`color.bg.${s}-solid`, "color.bg.primary", 3)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Part>
  );
}

// ---- the base palette: the version the current theme uses --------------------

const HUES = ["gray", "blue", "green", "orange", "red"] as const;
const ROLES = ["App bg", "Subtle bg", "Element", "Hover", "Selected", "Subtle border", "Border", "Strong border", "Solid", "Solid hover", "Text low", "Text high"];

/** One version of the palette, light or dark: five hues of twelve steps. */
function PaletteRows({ palette, suffix, className }: { palette: Named[]; suffix: "" | "-dark"; className: string }) {
  const scale = (name: string) => palette.filter((t) => t.id.startsWith(name + ".")).sort((a, b) => Number(a.id.split(".")[1]) - Number(b.id.split(".")[1]));
  return (
    <div className={`${className} flex-col gap-2`}>
      {HUES.map((hue) => (
        <div key={hue} className="grid grid-cols-[64px_repeat(12,1fr)] items-center gap-2">
          <span className="text-label-13">{hue}</span>
          {scale(hue + suffix).map((t) => (
            <span key={t.id} title={`${t.id}\n${t.oklch}\n${t.css}`} className="h-12 rounded-xs material-small" style={{ background: `var(${t.cssVar})` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** The base layer: each hue's twelve steps, with what each step is for, in the current theme's version. */
function Palette({ palette }: { palette: Named[] }) {
  return (
    <Part
      id="palette"
      title="Base palette"
      description="Five hues of twelve steps, in a light and a dark version; step N does the same job in both, so a theme flips by pointing at the other. This is the current theme's version. Screens never use a step: the semantic tokens below point at them. Hover a swatch for its OKLCH value."
    >
      <div className="flex flex-col gap-2">
        {/* Step numbers only; what each step is for shows on hover. */}
        <div className="grid grid-cols-[64px_repeat(12,1fr)] gap-2">
          <span />
          {ROLES.map((role, i) => (
            <span key={role} title={role} className="text-mono-label-12 text-tertiary">
              {i + 1}
            </span>
          ))}
        </div>
        <PaletteRows palette={palette} suffix="" className="flex dark:hidden" />
        <PaletteRows palette={palette} suffix="-dark" className="hidden dark:flex" />
      </div>
    </Part>
  );
}

// ---- the whole specimen -----------------------------------------------------

/** Each group is a section of the page, at the same level as Examples and Guidelines; there's no Tokens part around them. */
export function ColorSpecimen({ tokens }: { tokens: Named[] }) {
  const pick = (prefix: string) => tokens.filter((t) => !t.palette && t.id.startsWith(prefix));
  return (
    <>
      <Palette palette={tokens.filter((t) => t.palette)} />
      <Semantic
        id="backgrounds"
        title="Backgrounds"
        description="Surfaces, from the main panel to wells, hover and selection; inverse surfaces; and per status a subtle and a solid fill."
        tokens={pick("color.bg.")}
      />
      <Semantic id="content" title="Content" description="Text and icons, by how much they stand out, then inverse and status content." tokens={pick("color.content.")} />
      <Semantic id="borders" title="Borders" description="For inputs, badges and table frames. Panels, cards and menus take a material instead." tokens={pick("color.border.")} />
      <Semantic id="dividers" title="Dividers" tokens={pick("color.divider.")} />
      <Semantic id="rings" title="Material rings" description="The edge of every material, and the status rings that recolor it." tokens={pick("color.ring.")} />
      <Semantic id="focus" title="Focus and selection" tokens={[...pick("color.focus"), ...pick("color.selection")]} />
      <Semantic id="code" title="Code" description="Syntax colors, inside code blocks only: the one place hue marks something other than a state." tokens={pick("color.code.")} />
      <Contrast tokens={tokens} />
    </>
  );
}
