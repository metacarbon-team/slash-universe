"use client";

// Chart: values over time or across categories, as bars or lines, in Slash's data-vis colors.
// Like Analytics' spend chart: light gridlines, the values on the left in small chips, the
// periods under the bars in small capitals, and a legend of square dots.
//
//   <Chart
//     aria-label="Spend by month"
//     data={[{ month: "Jul", card: 120400, ach: 80200 }, …]}
//     index="month"
//     series={[{ key: "card", label: "Card" }, { key: "ach", label: "ACH" }]}
//     format="currency"
//   />
//
// Hover a period, or Tab to the chart and use the arrows, to read its values. Screen readers get
// the same numbers as a table. Drawn as SVG, with no charting library.

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { tv, type VariantProps } from "../lib/tv";

export const chartStyles = tv({
  slots: {
    root: "flex w-full flex-col gap-3",
    // The plot and its axes; the readout floats over it.
    frame: "relative w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus rounded-xs",
    svg: "block overflow-visible",
    // A value on the left: a 20px chip, caption, 4px corners.
    yLabel: [
      "absolute left-0 flex h-5 -translate-y-1/2 items-center rounded-xs border border-neutral-prominent-default bg-neutral-prominent-default px-1.5",
      "typography-caption-regular whitespace-nowrap text-neutral-normal-default tabular-nums",
    ],
    xLabel: "absolute top-0 -translate-x-1/2 typography-uppercase-small whitespace-nowrap text-neutral-normal-default",
    // What a hovered period holds, beside it.
    readout: [
      "pointer-events-none absolute top-0 z-10 flex min-w-40 flex-col gap-1 rounded-md border border-neutral-normal-default bg-surface-neutral px-3 py-2 shadow-md",
      "typography-body-medium text-neutral-prominent-default",
    ],
    readoutTitle: "typography-caption-regular text-neutral-normal-default",
    readoutRow: "flex items-center gap-2",
    readoutValue: "ms-auto ps-4 tabular-nums",
    legend: "flex flex-wrap items-center gap-x-4 gap-y-1",
    legendItem: "flex items-center gap-1.5 typography-body-medium text-neutral-normal-default",
    // A square dot, 8px, small corners, like Slash's legend.
    dot: "size-2 shrink-0 rounded-2xs",
  },
  variants: {
    legend: {
      top: { root: "flex-col-reverse" },
      bottom: {},
      none: { legend: "hidden" },
    },
  },
  defaultVariants: { legend: "bottom" },
});

/** A data-vis color by its number, or one of the balance colors. */
export type ChartColor =
  | "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12" | "13" | "14" | "15"
  | "balance-high" | "balance-low" | "treasury" | "inactive";

/** The order series take colors in when they don't name one: hues far apart first. */
export const CHART_COLOR_ORDER: ChartColor[] = ["05", "06", "07", "11", "03", "08", "14", "10", "13", "15", "01", "09", "02", "04", "12"];

const colorVar = (c: ChartColor) =>
  c === "balance-high" || c === "balance-low" ? `var(--color-chart-${c})` : c === "treasury" || c === "inactive" ? `var(--color-chart-balance-${c})` : `var(--color-datavis-${c})`;

export type ChartSeries = {
  /** The data's key for this series. */
  key: string;
  /** Its name in the legend and the readout. */
  label: string;
  /** A data-vis color. By the series' order if left out. */
  color?: ChartColor;
};

export type ChartFormat = "currency" | "number" | "percent";

export type ChartProps = {
  /** Names the chart for screen readers, like "Spend by month". */
  "aria-label": string;
  /** One row per period or category. */
  data: Record<string, string | number>[];
  /** The key whose value labels each row, like "month". */
  index: string;
  series: ChartSeries[];
  /** Bars (the default) or lines. */
  type?: "bar" | "line";
  /** Bars stacked into one per row (the default), or side by side. */
  stacked?: boolean;
  /** How values read: dollars (the default), plain numbers, or percents of 100. */
  format?: ChartFormat;
  /** The plot's height in px, without the period labels. 240 by default. */
  height?: number;
  className?: string;
} & VariantProps<typeof chartStyles>;

const formatter = (format: ChartFormat, compact: boolean) => {
  if (format === "percent") return (v: number) => `${Math.round(v)}%`;
  const nf = new Intl.NumberFormat("en-US", {
    style: format === "currency" ? "currency" : "decimal",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : format === "currency" ? 2 : 0,
    minimumFractionDigits: compact || format !== "currency" ? 0 : 2,
  });
  return (v: number) => nf.format(v);
};

/** Round steps: 1, 2, 2.5 or 5 times a power of ten, so the axis reads $0, $50K, $100K. */
function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

// Room for the chips at the left, half a chip above the top line, and the labels under the plot.
const Y_GUTTER = 64;
const TOP = 10;
const X_GUTTER = 24;

/** Values over time or across categories, as stacked or side-by-side bars, or lines. */
export function Chart({
  "aria-label": ariaLabel,
  data,
  index,
  series,
  type = "bar",
  stacked = true,
  format = "currency",
  height = 240,
  legend,
  className,
}: ChartProps) {
  const s = chartStyles({ legend });
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const tableId = useId();

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const colored = useMemo(() => series.map((sr, i) => ({ ...sr, fill: colorVar(sr.color ?? CHART_COLOR_ORDER[i % CHART_COLOR_ORDER.length]) })), [series]);
  const full = formatter(format, false);
  const short = formatter(format, true);

  const max = useMemo(() => {
    const values = data.map((row) => (type === "bar" && stacked ? colored.reduce((sum, sr) => sum + num(row[sr.key]), 0) : Math.max(...colored.map((sr) => num(row[sr.key])))));
    return Math.max(0, ...values);
  }, [data, colored, type, stacked]);
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];

  const plotW = Math.max(0, width - Y_GUTTER);
  const band = data.length ? plotW / data.length : 0;
  const y = (v: number) => TOP + (height - TOP) - (v / top) * (height - TOP);
  const cx = (i: number) => Y_GUTTER + band * i + band / 2;

  const move = useCallback(
    (e: KeyboardEvent) => {
      if (!data.length) return;
      const last = data.length - 1;
      const next =
        e.key === "ArrowRight" ? Math.min(last, (active ?? -1) + 1) : e.key === "ArrowLeft" ? Math.max(0, (active ?? data.length) - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : e.key === "Escape" ? null : undefined;
      if (next === undefined) return;
      e.preventDefault();
      setActive(next);
    },
    [active, data.length],
  );

  const bars = () =>
    data.map((row, i) => {
      const barW = Math.min(32, band * (stacked ? 0.56 : 0.72));
      const dim = active !== null && active !== i;
      if (stacked) {
        let base = 0;
        const filled = colored.filter((sr) => num(row[sr.key]) > 0);
        return (
          <g key={i} opacity={dim ? 0.4 : 1}>
            {filled.map((sr, j) => {
              const v = num(row[sr.key]);
              const y0 = y(base);
              base += v;
              const y1 = y(base);
              const isTop = j === filled.length - 1;
              // 1px between segments; 2px corners on the top one.
              const h = Math.max(0, y0 - y1 - (j > 0 ? 1 : 0));
              return <rect key={sr.key} x={cx(i) - barW / 2} y={y1} width={barW} height={h} rx={isTop ? 2 : 0} fill={sr.fill} />;
            })}
          </g>
        );
      }
      const each = barW / colored.length;
      return (
        <g key={i} opacity={dim ? 0.4 : 1}>
          {colored.map((sr, j) => {
            const v = num(row[sr.key]);
            return <rect key={sr.key} x={cx(i) - barW / 2 + j * each} y={y(v)} width={Math.max(0, each - 1)} height={height - y(v)} rx={2} fill={sr.fill} />;
          })}
        </g>
      );
    });

  const lines = () =>
    colored.map((sr) => (
      <g key={sr.key}>
        <polyline points={data.map((row, i) => `${cx(i)},${y(num(row[sr.key]))}`).join(" ")} fill="none" stroke={sr.fill} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {active !== null ? <circle cx={cx(active)} cy={y(num(data[active][sr.key]))} r={4} fill={sr.fill} stroke="var(--background-color-surface-neutral)" strokeWidth={2} /> : null}
      </g>
    ));

  const activeRow = active !== null ? data[active] : null;
  const readoutLeft = active !== null ? (cx(active) > width / 2 ? cx(active) - band / 2 - 8 : cx(active) + band / 2 + 8) : 0;

  return (
    <div className={s.root({ className })}>
      <div
        ref={frameRef}
        className={s.frame()}
        style={{ height: height + X_GUTTER }}
        role="group"
        aria-label={ariaLabel}
        aria-describedby={tableId}
        tabIndex={0}
        onKeyDown={move}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const i = Math.floor((e.clientX - rect.left - Y_GUTTER) / band);
          setActive(i >= 0 && i < data.length ? i : null);
        }}
      >
        {width > 0 ? (
          <>
            <svg className={s.svg()} width={width} height={height} aria-hidden>
              {ticks.map((t) => (
                <line key={t} x1={Y_GUTTER} x2={width} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--border-color-neutral-normal-default)" : "var(--border-color-neutral-subtle-default)"} />
              ))}
              {active !== null && type === "line" ? <line x1={cx(active)} x2={cx(active)} y1={TOP} y2={height} stroke="var(--border-color-neutral-normal-default)" /> : null}
              {type === "bar" ? bars() : lines()}
            </svg>
            {ticks.map((t) => (
              <span key={t} aria-hidden className={s.yLabel()} style={{ top: y(t) }}>
                {short(t)}
              </span>
            ))}
            <div aria-hidden className="absolute inset-x-0" style={{ top: height + 8 }}>
              {data.map((row, i) => (
                <span key={i} className={s.xLabel()} style={{ left: cx(i) }}>
                  {String(row[index])}
                </span>
              ))}
            </div>
            {activeRow ? (
              <div aria-hidden className={s.readout()} style={{ left: readoutLeft, transform: cx(active!) > width / 2 ? "translateX(-100%)" : undefined }}>
                <span className={s.readoutTitle()}>{String(activeRow[index])}</span>
                {colored.map((sr) => (
                  <span key={sr.key} className={s.readoutRow()}>
                    <span className={s.dot()} style={{ background: sr.fill }} />
                    {sr.label}
                    <span className={s.readoutValue()}>{full(num(activeRow[sr.key]))}</span>
                  </span>
                ))}
                {type === "bar" && stacked && colored.length > 1 ? (
                  <span className={s.readoutRow()}>
                    Total
                    <span className={s.readoutValue()}>{full(colored.reduce((sum, sr) => sum + num(activeRow[sr.key]), 0))}</span>
                  </span>
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <div className={s.legend()} aria-hidden>
        {colored.map((sr) => (
          <span key={sr.key} className={s.legendItem()}>
            <span className={s.dot()} style={{ background: sr.fill }} />
            {sr.label}
          </span>
        ))}
      </div>
      {/* The numbers, for screen readers. */}
      <table id={tableId} className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">{index}</th>
            {colored.map((sr) => (
              <th key={sr.key} scope="col">
                {sr.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <th scope="row">{String(row[index])}</th>
              {colored.map((sr) => (
                <td key={sr.key}>{full(num(row[sr.key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span aria-live="polite" className="sr-only">
        {activeRow ? `${String(activeRow[index])}: ${colored.map((sr) => `${sr.label} ${full(num(activeRow[sr.key]))}`).join(", ")}` : ""}
      </span>
    </div>
  );
}
