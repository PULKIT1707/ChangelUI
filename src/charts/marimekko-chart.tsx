"use client";
// Marimekko (mosaic) chart: column widths show each group's share of the total and the stacked
// segments show the mix inside it, so "big market, small share" reads at a glance. Hover or arrow
// keys walk the cells with a tooltip and a spoken readout; legend chips spotlight one series.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor, withOpacity } from "./core/color";
import { formatNumber, getNumberFormat, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, ChartTip, TipRow, useChartUid } from "./core/frame";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
import { useChartSize } from "./core/use-chart-size";
export interface MarimekkoColumn {
  label: string;
  /** Series name -> value. Missing series count as 0. */
  values: Readonly<Record<string, number>>;
  key?: string;
}
export interface MarimekkoChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  data: readonly MarimekkoColumn[];
  /** Series order (bottom to top). Default the order series first appear in. */
  series?: readonly string[];
  /** Series colors by name. Default the chart palette. */
  colors?: Readonly<Record<string, string>>;
  /** Plot height in px. Default 320. */
  height?: number;
  /** Gap between columns in px. Default 3. */
  gap?: number;
  /** Share labels inside cells that are big enough. Default true. */
  showLabels?: boolean;
  /** Legend chips. Default true. */
  legend?: boolean;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Marimekko chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}
const AXIS = 34;
const BOTTOM = 40;
const clean = (v: number | undefined) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
/** Column x-ranges (0..1) proportional to the totals. */
export function marimekkoColumns(totals: readonly number[]): Array<{ x0: number; x1: number }> {
  const sum = totals.reduce((a, v) => a + clean(v), 0);
  let acc = 0;
  return totals.map((v) => {
    const x0 = sum ? acc / sum : 0;
    acc += clean(v);
    return { x0, x1: sum ? acc / sum : 0 };
  });
}
/** A mosaic of group size (width) by mix (height), with spotlight, keyboard walk and a data table. */
export const MarimekkoChart = React.forwardRef<HTMLElement, MarimekkoChartProps>(function MarimekkoChart(
  {
    data,
    series: seriesProp,
    colors,
    height = 320,
    gap = 3,
    showLabels = true,
    legend = true,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Marimekko chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const { width } = useChartSize(boxRef, { initialWidth: 640, height });
  const [hover, setHover] = React.useState<{ c: number; s: number } | null>(null);
  const [spot, setSpot] = React.useState<string | null>(null);
  const [pinned, setPinned] = React.useState<string | null>(null);
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const pct = getNumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const series = React.useMemo(() => {
    if (seriesProp?.length) return [...seriesProp];
    const seen: string[] = [];
    for (const col of data) for (const name of Object.keys(col.values)) if (!seen.includes(name)) seen.push(name);
    return seen;
  }, [data, seriesProp]);
  const colorOf = (name: string, i: number) => colors?.[name] ?? categoricalColor(i);
  const totals = data.map((col) => series.reduce((a, s) => a + clean(col.values[s]), 0));
  const grand = totals.reduce((a, v) => a + v, 0);
  const ranges = marimekkoColumns(totals);
  const plotW = Math.max(40, width - AXIS);
  const plotH = Math.max(40, height);
  const g = Math.max(0, gap);
  const cells = data.map((col, c) => {
    const r = ranges[c]!;
    const x = AXIS + r.x0 * plotW + g / 2;
    const w = Math.max(0, (r.x1 - r.x0) * plotW - g);
    let acc = 0;
    const segs = series.map((name, s) => {
      const v = clean(col.values[name]);
      const share = totals[c] ? v / totals[c] : 0;
      const y1 = plotH - acc * plotH;
      acc += share;
      const y0 = plotH - acc * plotH;
      return { name, s, v, share, x, w, y: y0, h: Math.max(0, y1 - y0 - (share > 0 ? 1.5 : 0)), color: colorOf(name, s) };
    });
    return { label: col.label, key: col.key ?? col.label, total: totals[c]!, share: grand ? totals[c]! / grand : 0, x, w, segs };
  });
  const activeSeries = hover ? series[hover.s] ?? null : (spot ?? pinned);
  const cur = hover ? cells[hover.c]?.segs[hover.s] : undefined;
  const curCol = hover ? cells[hover.c] : undefined;
  const readout = cur && curCol ? `${curCol.label}, ${cur.name}: ${fmt(cur.v)}, ${pct.format(cur.share)} of ${curCol.label}; ${curCol.label} is ${pct.format(curCol.share)} of the total.` : "";
  const summary = cells.length
    ? `${cells.map((c) => `${c.label} ${pct.format(c.share)} of total (${c.segs.map((s) => `${s.name} ${pct.format(s.share)}`).join(", ")})`).join("; ")}.`
    : `${chartLabel}: no data.`;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!cells.length || !series.length) return;
    const at = hover ?? { c: 0, s: 0 };
    let { c, s } = at;
    if (e.key === "ArrowRight") c = Math.min(cells.length - 1, c + (hover ? 1 : 0));
    else if (e.key === "ArrowLeft") c = Math.max(0, c - 1);
    else if (e.key === "ArrowUp") s = Math.min(series.length - 1, s + (hover ? 1 : 0));
    else if (e.key === "ArrowDown") s = Math.max(0, s - 1);
    else if (e.key === "Home") c = 0;
    else if (e.key === "End") c = cells.length - 1;
    else if (e.key === "Escape") {
      setHover(null);
      return;
    } else return;
    e.preventDefault();
    setHover({ c, s });
  };
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <ChartFigure
      ref={ref}
      uid={uid}
      title={title}
      description={description}
      titleAs={titleAs}
      label={typeof title === "string" ? title : chartLabel}
      summary={summary}
      {...rest}
      className={cn("w-full", className)}
    >
      <div
        ref={boxRef}
        tabIndex={cells.length ? 0 : undefined}
        role={cells.length ? "application" : undefined}
        aria-roledescription={cells.length ? "interactive chart" : undefined}
        aria-label={`${typeof title === "string" ? title : chartLabel}. Arrow keys move between cells.`}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
        onPointerLeave={() => setHover(null)}
        className={cn(blockReset, focusRing, "relative w-full rounded-pui-md")}
        style={{ height: plotH + BOTTOM }}
      >
        <svg width="100%" height={plotH + BOTTOM} viewBox={`0 0 ${width} ${plotH + BOTTOM}`} aria-hidden="true" className={cn(blockReset, "block overflow-visible")}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={AXIS} x2={width} y1={plotH - t * plotH} y2={plotH - t * plotH} stroke="var(--pui-border)" strokeDasharray={t === 0 ? undefined : "2 4"} />
              <text x={AXIS - 6} y={plotH - t * plotH} dy="0.32em" textAnchor="end" fontSize={10} fill="var(--pui-muted-foreground)" className="tabular-nums">
                {pct.format(t)}
              </text>
            </g>
          ))}
          {cells.map((col, c) => (
            <g key={col.key}>
            <motion.g
              style={{ originY: 1 }}
              initial={anim.entrance ? { scaleY: 0, opacity: 0 } : false}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={anim.reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 26, delay: anim.entrance ? c * 0.06 : 0 }}
            >
              {col.segs.map((seg) => {
                const on = hover?.c === c && hover.s === seg.s;
                const dim = activeSeries !== null && activeSeries !== seg.name;
                return (
                  <rect
                    key={seg.name}
                    x={seg.x}
                    y={seg.y}
                    width={seg.w}
                    height={seg.h}
                    rx={3}
                    fill={dim ? withOpacity(seg.color, 0.25) : seg.color}
                    stroke={on ? "var(--pui-foreground)" : "none"}
                    strokeWidth={on ? 2 : 0}
                    style={{ transition: "fill 180ms" }}
                    onPointerEnter={() => setHover({ c, s: seg.s })}
                  />
                );
              })}
              {showLabels
                ? col.segs.map((seg) =>
                    seg.w > 44 && seg.h > 22 ? (
                      <text
                        key={`l-${seg.name}`}
                        x={seg.x + 8}
                        y={seg.y + 15}
                        fontSize={11}
                        fontWeight={600}
                        fill="white"
                        pointerEvents="none"
                        className="tabular-nums"
                        style={{ opacity: activeSeries !== null && activeSeries !== seg.name ? 0.3 : 0.95 }}
                      >
                        {pct.format(seg.share)}
                      </text>
                    ) : null,
                  )
                : null}
            </motion.g>
              <text x={col.x + col.w / 2} y={plotH + 16} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--pui-foreground)">
                {col.w > 30 ? col.label : col.label.slice(0, 2)}
              </text>
              {col.w > 30 ? (
                <text x={col.x + col.w / 2} y={plotH + 31} textAnchor="middle" fontSize={10} fill="var(--pui-muted-foreground)" className="tabular-nums">
                  {pct.format(col.share)}
                </text>
              ) : null}
            </g>
          ))}
        </svg>
        <ChartTip
          open={!!cur}
          reducedMotion={anim.reducedMotion}
          left={cur ? (cur.x + cur.w / 2) / Math.max(1, width) : 0}
          top={cur ? cur.y / (plotH + BOTTOM) : 0}
          flipX={!!cur && cur.x + cur.w / 2 > width * 0.7}
          below={!!cur && cur.y < 70}
        >
          {cur && curCol ? (
            <>
              <div className={cn(blockReset, "mb-1 text-xs font-semibold")}>{curCol.label}</div>
              <TipRow swatch={cur.color} label={cur.name} value={fmt(cur.v)} />
              <TipRow label={`Share of ${curCol.label}`} value={pct.format(cur.share)} tone="muted" />
              <TipRow label="Group share of total" value={pct.format(curCol.share)} tone="muted" />
            </>
          ) : null}
        </ChartTip>
      </div>
      {legend && series.length ? (
        <div role="group" aria-label="Series" className={cn(blockReset, "flex flex-wrap items-center gap-1")}>
          {series.map((name, i) => {
            const on = pinned === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => setPinned(on ? null : name)}
                onPointerEnter={() => setSpot(name)}
                onPointerLeave={() => setSpot(null)}
                onFocus={() => setSpot(name)}
                onBlur={() => setSpot(null)}
                className={cn(
                  controlReset,
                  focusRing,
                  "inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-pui-md px-2 py-1 text-xs transition-[opacity,background-color] duration-150 hover:bg-pui-muted",
                  on ? "bg-pui-muted" : "",
                  activeSeries && activeSeries !== name ? "opacity-55" : "",
                )}
              >
                <span aria-hidden="true" className={cn(blockReset, "size-2.5 shrink-0 rounded-[3px]")} style={{ background: colorOf(name, i) }} />
                <span className={cn(blockReset, "text-pui-foreground")}>{name}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <ChartLiveRegion text={readout} />
      <ChartTable
        caption={typeof title === "string" ? title : chartLabel}
        columns={["Group", ...series, "Total", "Share of total"]}
        rows={cells.map((c) => [c.label, ...c.segs.map((s) => `${fmt(s.v)} (${pct.format(s.share)})`), fmt(c.total), pct.format(c.share)])}
        visible={false}
      />
    </ChartFigure>
  );
});
