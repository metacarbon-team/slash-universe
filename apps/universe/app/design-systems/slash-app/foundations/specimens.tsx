// Slash app's tokens on its foundation pages. The pages are Internal app, so Slash app's
// stylesheet never loads here: every sample is drawn from the token's own value, as data, with the
// light and dark values both rendered and the page's theme showing one. Only Slash app's fonts load
// (in the layout), for the type samples. Live components wait for the frame.

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Bell, Check, CreditCard, GearSix, MagnifyingGlass, X } from "@phosphor-icons/react/dist/ssr";
import { cryptoMarks, icons, markParts, tokens, type SystemIcon, type Token } from "@slash-universe/slash-app/data";
import type { CSSProperties, ReactNode, SVGProps } from "react";
import { Part } from "../../_review/review";
import { Group } from "../../internal-app/foundations/specimens";
import { TokenTable, type TokenRow } from "../../internal-app/foundations/token-table";
import { byId } from "../_review/entry";

type Named = Token & { name: string };

const named: Named[] = tokens.map((t) => ({ ...t, name: byId.get(t.id)?.name ?? t.id }));
const tokenById = new Map(named.map((t) => [t.id, t]));
const under = (prefix: string) => named.filter((t) => t.id === prefix || t.id.startsWith(prefix + "."));

// ---- light and dark -------------------------------------------------------------

type Mode = "light" | "dark";

/** A token's value in a theme: OKLCH where it has one, else plain CSS. */
const valueIn = (t: Named | undefined, mode: Mode) => {
  if (!t) return "transparent";
  const dark = mode === "dark" ? t.themes.dark : undefined;
  return dark ? (dark.oklch ?? dark.css) : (t.oklch ?? t.css);
};
const colorOf = (id: string, mode: Mode) => valueIn(tokenById.get(id), mode);

/** Both renders; the page's theme (data-theme on <html>) shows one. */
function Themed({ render }: { render: (mode: Mode) => ReactNode }) {
  return (
    <>
      <span className="contents dark:hidden">{render("light")}</span>
      <span className="hidden dark:contents">{render("dark")}</span>
    </>
  );
}

/** What a token points at in each theme, like neutral.100 and neutral-dark.200. */
function Alias({ t }: { t: Named }) {
  return <Themed render={(mode) => (mode === "dark" ? (t.themes.dark?.aliasOf ?? t.themes.dark?.css ?? t.aliasOf ?? t.css) : (t.aliasOf ?? t.css))} />;
}

/** A fixed slot for a sample, so names line up when samples differ. */
function Slot({ className = "w-16", children }: { className?: string; children?: ReactNode }) {
  return <span className={`flex shrink-0 items-center ${className}`}>{children}</span>;
}

const SANS: CSSProperties = { fontFamily: '"Inter Variable", Inter, system-ui, sans-serif' };

// ---- color samples ----------------------------------------------------------------

const surface = (mode: Mode) => colorOf("color.bg.surface.neutral", mode);
const edge = (mode: Mode) => colorOf("color.border.neutral.normal.default", mode);

/** The fill a text color is meant to sit on: a bold fill for the bold levels, a button's fill for its text, else the surface. */
function groundFor(t: Named, mode: Mode) {
  const [, , family, level, state = "default"] = t.id.split(".");
  if (family === "button") return colorOf(`color.bg.button.${level}.${state}`, mode);
  if (["bold", "bolder", "boldest"].includes(level ?? "")) return colorOf(`color.bg.${family}.bold.default`, mode) ?? surface(mode);
  return surface(mode);
}

function ColorSample({ t, mode }: { t: Named; mode: Mode }) {
  const v = valueIn(t, mode);
  const box = "h-8 w-full rounded-xs";
  const area = t.id.split(".")[1];
  // Content colors text and icons alike: a star, filled with currentColor, beside the text.
  if (area === "content") {
    return (
      <span className={`${box} flex items-center justify-center gap-1`} style={{ ...SANS, background: groundFor(t, mode), color: v, fontWeight: 600, fontSize: 14, boxShadow: `inset 0 0 0 1px ${edge(mode)}` }}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path d="M8 1.5 9.9 6.1l4.6.4-3.5 3 1.1 4.6L8 11.6l-4.1 2.5 1.1-4.6-3.5-3 4.6-.4z" fill="currentColor" />
        </svg>
        Aa
      </span>
    );
  }
  if (area === "border") {
    return <span className={box} style={{ background: surface(mode), border: `2px solid ${v}` }} />;
  }
  if (area === "focus") {
    return (
      <span className={`${box} flex items-center justify-center`} style={{ background: surface(mode), boxShadow: `inset 0 0 0 1px ${edge(mode)}` }}>
        <span className="h-4 w-10 rounded-xs" style={{ outline: `2px solid ${v}`, outlineOffset: 1 }} />
      </span>
    );
  }
  // A fill: on the surface, with a hairline, so near-white and translucent fills still show.
  return (
    <span className={box} style={{ background: surface(mode), boxShadow: `inset 0 0 0 1px ${edge(mode)}` }}>
      <span className="block h-full w-full rounded-xs" style={{ background: v }} />
    </span>
  );
}

const colorRow = (t: Named): TokenRow => ({
  id: t.id,
  name: t.name,
  utility: t.utility ?? undefined,
  value: <Alias t={t} />,
  use: t.description ?? undefined,
  sample: (
    <Slot>
      <Themed render={(mode) => <ColorSample t={t} mode={mode} />} />
    </Slot>
  ),
});

// Families and the other groups of semantic colors, in the order they're read.
const BUCKETS: Array<{ key: string; title: string; description?: string }> = [
  { key: "surface", title: "Surfaces", description: "The main surface and the app background behind it." },
  { key: "neutral", title: "Neutral", description: "Most of the UI: controls, text and edges." },
  { key: "accent", title: "Accent", description: "Slash's gold: brand moments and the selected state." },
  { key: "info", title: "Info" },
  { key: "success", title: "Success" },
  { key: "warning", title: "Warning" },
  { key: "danger", title: "Danger" },
  { key: "interactive", title: "Interactive", description: "Transparent washes, clear until hovered or pressed, for rows and ghost controls over any surface." },
  { key: "overlay", title: "Overlays and blanket", description: "White (normal) or black (reversed) washes over content, and the scrim behind a drawer or dialog." },
  { key: "transparent", title: "Translucent", description: "Edges over images or color." },
  { key: "link", title: "Links" },
  { key: "button", title: "Solid buttons", description: "The CTA and destructive buttons' own fills, text and edges." },
];
const bucketOf = (t: Named) => {
  const key = t.id.split(".")[2];
  return key === "blanket" ? "overlay" : key;
};

/** One area of semantic colors (backgrounds, text, borders or icons), a table per family. */
function SemanticArea({ area, label }: { area: string; label: string }) {
  const all = under(`color.${area}`);
  return (
    <div className="flex flex-col gap-6">
      {BUCKETS.map((b) => {
        const rows = all.filter((t) => bucketOf(t) === b.key);
        return rows.length ? (
          <Group key={b.key} title={b.title} description={b.description}>
            <TokenTable label={`${label}: ${b.title}`} highlightRows rows={rows.map(colorRow)} />
          </Group>
        ) : null;
      })}
    </div>
  );
}

// ---- the palette --------------------------------------------------------------------

const HUES = ["neutral", "gold", "red", "blue", "orange", "green"];
const stepNumber = (id: string) => Number(id.split(".")[1].replace("-", "."));
const paletteOf = (group: string) => named.filter((t) => t.palette && t.id.split(".")[0] === group).sort((a, b) => stepNumber(a.id) - stepNumber(b.id));

function Swatches({ group, label }: { group: string; label: string }) {
  return (
    <div className="grid grid-cols-[64px_repeat(13,1fr)] items-center gap-1.5">
      <span className="text-label-13">{label}</span>
      {/* Neutral starts at 000; every other hue at 100, under neutral's 100. */}
      {group.startsWith("neutral") ? null : <span />}
      {paletteOf(group).map((t) => (
        <span key={t.id} title={`${t.id}\n${t.oklch ?? ""}\n${t.css}`} className="h-10 rounded-xs material-small" style={{ background: t.oklch ?? t.css }} />
      ))}
    </div>
  );
}

function Palette() {
  const steps = paletteOf("neutral").map((t) => t.id.split(".")[1]);
  const alphas = [...new Set(named.filter((t) => t.palette && t.id.startsWith("alpha-")).map((t) => t.id.split(".")[0]))];
  return (
    <>
      <Part
        id="palette"
        title="Base palette"
        description="Six warm hues, from 000 (neutral only) and 100 to 1200, in the current theme's version. Screens never use a step: the semantic colors below point at them. Hover a swatch for its OKLCH value."
      >
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-[64px_repeat(13,1fr)] gap-1.5">
            <span />
            {steps.map((s) => (
              <span key={s} className="text-mono-label-12 text-tertiary">
                {s}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-1.5 dark:hidden">
            {HUES.map((h) => (
              <Swatches key={h} group={h} label={h} />
            ))}
          </div>
          <div className="hidden flex-col gap-1.5 dark:flex">
            {HUES.map((h) => (
              <Swatches key={h} group={`${h}-dark`} label={h} />
            ))}
          </div>
        </div>
      </Part>
      <Part id="alpha" title="Alpha" description="The translucent steps the semantic colors use, named by percent, over the current theme's surface.">
        <div className="flex flex-col gap-1.5">
          {alphas
            .filter((g) => !g.endsWith("-dark"))
            .map((g) => (
              <div key={g} className="flex flex-col gap-1.5">
                <Themed
                  render={(mode) => {
                    const group = mode === "dark" ? `${g}-dark` : g;
                    return (
                      <div className="flex items-center gap-1.5">
                        <span className="w-24 shrink-0 text-label-13">{g.replace("alpha-", "")}</span>
                        {paletteOf(group).map((t) => (
                          <span key={t.id} className="flex flex-col items-center gap-0.5">
                            <span className="size-8 rounded-xs material-small" style={{ background: surface(mode) }}>
                              <span className="block size-full rounded-xs" style={{ background: t.oklch ?? t.css }} title={`${t.id}\n${t.oklch ?? t.css}`} />
                            </span>
                            <span className="text-mono-label-12 text-tertiary">{t.id.split(".")[1].replace("-", ".")}</span>
                          </span>
                        ))}
                      </div>
                    );
                  }}
                />
              </div>
            ))}
        </div>
      </Part>
    </>
  );
}

// ---- typography -----------------------------------------------------------------------

type TypeValue = {
  fontFamily: string[];
  fontSize: { value: number };
  fontWeight: number;
  letterSpacing?: { value: number };
  lineHeight: number;
};

const styleOf = (t: Named): CSSProperties => {
  const v = t.value as TypeValue;
  return {
    fontFamily: v.fontFamily.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(", "),
    fontSize: v.fontSize.value,
    lineHeight: `${Math.round(v.fontSize.value * v.lineHeight)}px`,
    letterSpacing: v.letterSpacing?.value ?? 0,
    fontWeight: v.fontWeight,
    textTransform: t.id.startsWith("typography.uppercase.") ? "uppercase" : undefined,
  };
};

/** "14 / 20 · 0.15 · 525": size, line height, tracking and weight. */
const metrics = (t: Named) => {
  const v = t.value as TypeValue;
  return `${v.fontSize.value} / ${Math.round(v.fontSize.value * v.lineHeight)} · ${v.letterSpacing?.value ?? 0} · ${v.fontWeight}`;
};

const TYPE_GROUPS: Array<{ title: string; groups: string[]; sample: string; description?: string }> = [
  { title: "Headings", groups: ["h1", "h2", "h3"], sample: "Cards" },
  { title: "Title", groups: ["title"], sample: "Card requests" },
  { title: "Body", groups: ["body"], sample: "Approve 3 card requests", description: "The default for app text is typography-body-regular." },
  { title: "Caption", groups: ["caption"], sample: "Requested by Maya Chen" },
  { title: "Tiny", groups: ["tiny"], sample: "Requested by Maya Chen" },
  { title: "Uppercase", groups: ["uppercase"], sample: "Payments" },
  { title: "Button and link", groups: ["button", "link"], sample: "Approve" },
  { title: "Number and counter", groups: ["number", "counter"], sample: "$12,480.50", description: "IBM Plex Mono, so figures line up in a column." },
];

function TypeSpecimen() {
  const families = under("font.family");
  const weights = under("font.weight");
  const tracking = under("font.letter-spacing");
  return (
    <Part id="tokens" title="Tokens">
      <div className="flex flex-col gap-6">
        <Group title="Families, weights and tracking" description="Inter for everything, IBM Plex Mono for numbers. Weights and tracking come with a text style.">
          <TokenTable
            label="Families, weights and tracking"
            rows={[
              ...families.map((t) => ({
                id: t.id,
                name: t.name,
                utility: t.utility ?? undefined,
                value: (t.value as string[])[0],
                use: t.description ?? undefined,
                sample: (
                  <Slot className="w-12">
                    <span style={{ fontFamily: (t.value as string[]).map((f) => `"${f}"`).join(", "), fontSize: 20 }}>Aa</span>
                  </Slot>
                ),
              })),
              ...weights.map((t) => ({
                id: t.id,
                name: t.id.split(".").pop()!,
                value: String(t.value),
                use: t.description ?? undefined,
                sample: (
                  <Slot className="w-12">
                    <span style={{ ...SANS, fontSize: 20, fontWeight: Number(t.value) }}>Aa</span>
                  </Slot>
                ),
              })),
              ...tracking.map((t) => ({ id: t.id, name: `tracking ${t.id.split(".").pop()}`, value: t.css, use: t.description ?? undefined, sample: <Slot className="w-12" /> })),
            ]}
          />
        </Group>
        {TYPE_GROUPS.map((g) => (
          <Group key={g.title} title={g.title} description={g.description}>
            <TokenTable
              label={`${g.title} styles`}
              rows={g.groups.flatMap((group) =>
                under(`typography.${group}`).map((t) => ({
                  id: t.id,
                  name: t.name,
                  utility: t.utility ?? undefined,
                  value: metrics(t),
                  use: t.description ?? undefined,
                  sample: (
                    <Slot className="w-44 overflow-hidden whitespace-nowrap">
                      <span style={styleOf(t)}>{g.sample}</span>
                    </Slot>
                  ),
                })),
              )}
            />
          </Group>
        ))}
      </div>
    </Part>
  );
}

// ---- spacing, sizes, radii, shadows, motion ----------------------------------------------

const px = (t: Named) => parseFloat(t.css);
const plainRow = (t: Named, sample?: ReactNode, value?: ReactNode): TokenRow => ({
  id: t.id,
  name: t.name,
  utility: t.utility ?? undefined,
  value: value ?? t.css,
  use: t.description ?? undefined,
  sample,
});
const bar = (t: Named) => (
  <Slot>
    <span className="h-3 bg-inverse-primary" style={{ width: px(t) }} />
  </Slot>
);

function SpaceSpecimen() {
  const unit = tokenById.get("space.unit");
  return (
    <Part id="tokens" title="Tokens">
      <div className="flex flex-col gap-6">
        <Group title="The 4px step" description="Tailwind's own, for every padding, gap and margin: p-4 is 16px.">
          <TokenTable label="Spacing unit" rows={unit ? [{ ...plainRow(unit, <Slot />), utility: unit.cssVar ?? undefined }] : []} />
        </Group>
        <Group title="Scale" description="The steps to stick to. The same number works with every spacing utility: p-4, gap-4, mt-4, px-4.">
          <TokenTable
            label="Spacing scale"
            rows={under("space.scale").map((t) => ({ ...plainRow(t, bar(t)), utility: `p-${px(t) / 4}`, use: t.description ?? "None." }))}
          />
        </Group>
      </div>
    </Part>
  );
}

function SizeSpecimen() {
  return (
    <Part id="tokens" title="Tokens">
      <div className="flex flex-col gap-6">
        <Group title="Icons">
          <TokenTable
            label="Icon sizes"
            rows={under("size.icons").map((t) =>
              plainRow(
                t,
                <Slot className="w-12">
                  <span className="rounded-xs bg-inverse-primary" style={{ width: px(t), height: px(t) }} />
                </Slot>,
              ),
            )}
          />
        </Group>
        <Group title="Sidebar">
          <TokenTable label="Sidebar widths" rows={under("size.sidebar").map((t) => plainRow(t, <Slot className="w-12" />))} />
        </Group>
      </div>
    </Part>
  );
}

function RadiusSpecimen() {
  return (
    <Part id="tokens" title="Tokens">
      <TokenTable
        label="Radii"
        rows={under("radius").map((t) =>
          plainRow(
            t,
            <Slot>
              <Themed
                render={(mode) => (
                  <span className="h-8 w-12" style={{ borderRadius: t.css, background: colorOf("color.bg.neutral.prominent.default", mode), border: `1px solid ${edge(mode)}` }} />
                )}
              />
            </Slot>,
          ),
        )}
      />
    </Part>
  );
}

/** A shadow's value, shortened for the table: its layers' offsets and blurs. */
const shadowSummary = (css: string) =>
  css
    .split(/,(?![^(]*\))/)
    .map((layer) => layer.trim().split(/\s+/).filter((p) => !p.startsWith("#")).join(" "))
    .join(", ");

function ShadowSpecimen() {
  return (
    <Part id="tokens" title="Tokens" description="The same in both themes, as in Slash.">
      <TokenTable
        label="Shadows"
        rows={under("shadow").map((t) =>
          plainRow(
            t,
            <Slot>
              <Themed
                render={(mode) => (
                  <span
                    className="h-8 w-12 rounded-sm"
                    style={{
                      background: t.id.startsWith("shadow.cta.") ? colorOf(`color.bg.button.${t.id.includes("destructive") ? "destructive" : "cta"}.default`, mode) : surface(mode),
                      border: t.id.startsWith("shadow.cta.") ? undefined : `1px solid ${colorOf("color.border.neutral.subtle.default", mode)}`,
                      boxShadow: t.css,
                    }}
                  />
                )}
              />
            </Slot>,
            shadowSummary(t.css),
          ),
        )}
      />
    </Part>
  );
}

function MotionSpecimen() {
  return (
    <Part id="tokens" title="Tokens">
      <TokenTable label="Motion" rows={under("motion").map((t) => plainRow(t))} />
    </Part>
  );
}

// ---- icons ------------------------------------------------------------------------

// Menu rows, where an icon sits beside text and a wrong line shows.
const LINE_ROWS: Array<[PhosphorIcon, string]> = [
  [MagnifyingGlass, "Search"],
  [CreditCard, "Cards"],
  [Bell, "Notifications"],
  [GearSix, "Settings"],
];

type LineProps = SVGProps<SVGSVGElement> & { weight?: "regular" | "bold" };

/** A do or don't: menu rows in Slash's type, their icons at one line. */
function LineCase({ dont, title, why, svgProps }: { dont?: boolean; title: string; why: string; svgProps: LineProps }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-3 rounded-md bg-muted p-4">
        {LINE_ROWS.map(([Icon, label]) => (
          <span key={label} className="flex items-center gap-2" style={{ ...SANS, fontSize: 14, lineHeight: "20px", fontWeight: 500 }}>
            <Icon size={16} aria-hidden {...svgProps} />
            {label}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="flex items-center gap-1.5">
          {dont ? <X aria-hidden className="size-icon-sm text-danger" /> : <Check aria-hidden className="size-icon-sm text-success" />}
          <span className="text-label-12-medium">{dont ? "Don't" : "Do"}</span>
          <span className="text-label-12">{title}</span>
        </span>
        <p className="text-body-13 text-secondary">{why}</p>
      </div>
    </div>
  );
}

/** One of the system's own icons: its regular weight at 16px and 24px, and its fill if it has one. */
function SystemIconTile({ name, icon }: { name: string; icon: SystemIcon }) {
  const draw = (markup: string, size: number) => (
    <svg width={size} height={size} viewBox={icon.viewBox} fill="none" aria-hidden dangerouslySetInnerHTML={{ __html: markup }} />
  );
  return (
    <div className="flex flex-col gap-3 rounded-md bg-muted p-3">
      <div className="flex items-end gap-3">
        {draw(icon.weights.regular, 16)}
        {draw(icon.weights.regular, 24)}
        {icon.weights.fill ? draw(icon.weights.fill, 24) : null}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-mono-label-13">{name}</span>
        <span className="text-body-13 text-secondary">{icon.weights.fill ? "regular, fill" : "regular"}</span>
      </div>
    </div>
  );
}

/** A crypto mark at 24px in its brand colors and in one color, its name, and the name CryptoIcon takes. */
function CryptoMarkTile({ name, label, svg, mono }: { name: string; label: string; svg: string; mono: string }) {
  // Prefix the mark's ids, so its gradients don't collide with another tile's.
  const draw = (source: string, form: string) => {
    const { viewBox, markup } = markParts(source);
    const scoped = markup.replace(/(id="|url\(#|href="#)([^")]+)/g, (_m, pre, id) => `${pre}${name}-${form}-${id}`);
    return <svg width={24} height={24} viewBox={viewBox} fill="none" aria-hidden dangerouslySetInnerHTML={{ __html: scoped }} />;
  };
  return (
    <div className="flex items-center gap-3 rounded-md bg-muted p-3">
      <div className="flex items-center gap-2">
        {draw(svg, "brand")}
        <span className="text-secondary">{draw(mono, "mono")}</span>
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="text-body-14 truncate">{label}</span>
        <code className="text-body-13 text-secondary">{name}</code>
      </div>
    </div>
  );
}

function IconsSpecimen() {
  const marks = Object.entries(cryptoMarks);
  const own = Object.entries(icons);
  return (
    <>
      <Part
        id="line"
        title="Line"
        description="An icon's line should weigh what the text beside it does. Slash's medium text needs a 1.2px line at 16px, between Phosphor's regular and bold, so the system's styles give every Phosphor icon that line. Import Phosphor's icons as they are."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <LineCase
            title="Slash's line, 1.2px"
            why="The icons weigh what the labels do, so each row reads as one thing."
            svgProps={{ weight: "regular", stroke: "currentColor", strokeWidth: 3.2, strokeLinejoin: "round" }}
          />
          <LineCase dont title="Phosphor's regular, 1px" why="Lighter than the labels: the icons fade next to them." svgProps={{ weight: "regular", stroke: "none" }} />
          <LineCase dont title="Bold for weight, 1.5px" why="Heavier than the labels: the icons pull the eye from them." svgProps={{ weight: "bold", stroke: "none" }} />
        </div>
      </Part>
      <Part
        id="system-icons"
        title="System icons"
        description="Icons Phosphor doesn't have, from systems/slash-app/icons/. Import them from the system by name; they take Phosphor's props."
      >
        {own.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
            {own.map(([name, icon]) => (
              <SystemIconTile key={name} name={name} icon={icon} />
            ))}
          </div>
        ) : (
          <p className="text-body-14 text-secondary">None yet. Add an SVG to systems/slash-app/icons/ and run pnpm ds:build.</p>
        )}
      </Part>
      <Part
        id="crypto"
        title="Crypto marks"
        description={'Networks\' and tokens\' own marks, in their brand colors, from web3icons (@web3icons/core, MIT). Each comes in its brand colors and as one shape in currentColor, so it can take a system text color. Draw one with Crypto icon by its name, like <CryptoIcon name="base" /> or <CryptoIcon name="base" color="subtle" />. To add a mark, import it from @web3icons/core\'s branded set in the system\'s crypto-marks.ts.'}
      >
        {(["network", "token"] as const).map((kind) => (
          <div key={kind} className="flex flex-col gap-2">
            <h3 className="text-body-14 text-secondary">{kind === "network" ? "Networks" : "Tokens"}</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
              {marks
                .filter(([, m]) => m.kind === kind)
                .map(([name, m]) => (
                  <CryptoMarkTile key={name} name={name} label={m.label} svg={m.svg} mono={m.mono} />
                ))}
            </div>
          </div>
        ))}
      </Part>
    </>
  );
}

// ---- by foundation --------------------------------------------------------------------

/** A foundation's tokens, as the parts of its page. Icons have no tokens (their sizes are on Sizes): their page shows the line, the system's own icons and the crypto marks. */
export function FoundationTokens({ id }: { id: string }) {
  switch (id) {
    case "color":
      return (
        <>
          <Palette />
          <Part id="backgrounds" title="Backgrounds" description="bg-{family}-{emphasis}-{state}, plus surfaces, washes, overlays and the solid buttons' fills.">
            <SemanticArea area="bg" label="Backgrounds" />
          </Part>
          <Part id="content" title="Content" description="text-{family}-{emphasis}-{state}, for text and icons alike: an icon takes the color through currentColor. Bold, bolder and boldest are for a bold fill, and show on one.">
            <SemanticArea area="content" label="Content" />
          </Part>
          <Part id="focus" title="Focus">
            <TokenTable label="Focus" rows={under("color.focus").map(colorRow)} />
          </Part>
          <Part
            id="data-vis"
            title="Data vis"
            description="A chart's series, fill-datavis-01 to 15, the same in both themes; Chart takes them in an order that keeps neighbors apart. The balance colors are for balance charts only: money in, money out, the treasury and empty bars."
          >
            {/* Keys like "10" sort before "01" in an object, so put them in order. */}
            <TokenTable label="Data vis" rows={[...under("color.datavis")].sort((a, b) => a.id.localeCompare(b.id)).map(colorRow)} />
            <TokenTable label="Balance charts" rows={under("color.chart").map(colorRow)} />
          </Part>
        </>
      );
    case "border":
      return (
        <Part id="tokens" title="Tokens" description="border-{family}-{emphasis}-{state}; dividers take the same names with divide-.">
          <SemanticArea area="border" label="Borders" />
        </Part>
      );
    case "typography":
      return <TypeSpecimen />;
    case "space":
      return <SpaceSpecimen />;
    case "size":
      return <SizeSpecimen />;
    case "radius":
      return <RadiusSpecimen />;
    case "shadow":
      return <ShadowSpecimen />;
    case "motion":
      return <MotionSpecimen />;
    case "icons":
      return <IconsSpecimen />;
    default:
      return null;
  }
}
