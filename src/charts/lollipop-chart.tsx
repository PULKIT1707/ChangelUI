"use client";
// Lollipop chart: a ranked list of categories as thin stems with a dot at the value. Less ink than
// bars, so many categories stay readable; a dashed reference line (average, median or a target)
// shows who is above or below at a glance. Rows are keyboard-walkable with a spoken readout.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor, withOpacity } from "./core/color";
import { estimateTextWidth, formatNumber, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { scaleLinear } from "./core/scale";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
import { useChartSize } from "./core/use-chart-size";
export interface LollipopDatum {
  label: string;
  value: number;
  key?: string;
}
export type LollipopReference = "average" | "median" | number | null;
export interface LollipopChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  data: readonly LollipopDatum[];
  /** Row order. Default "desc" (largest first). */
  sort?: "desc" | "asc" | "none";
  /** Dashed reference line: the average, the median, a fixed target, or none. Default "average". */
  reference?: LollipopReference;
  /** Label for a numeric reference, for example "Target". Default "Target". */
  referenceLabel?: string;
  /** Labels to emphasize; the rest are muted. Default none (all in the main color). */
  highlight?: readonly string[];
  /** Main color. Default the first chart color. */
  color?: string;
  /** Color rows below the reference with this color. Default none. */
  belowColor?: string;
  /** Row height in px. Default 30. */
  rowHeight?: number;
  /** Dot radius in px. Default 6. */
  dotRadius?: number;
  /** Value labels after each dot. Default true. */
  showValues?: boolean;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Lollipop chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}
const PAD_TOP = 22;
const PAD_BOTTOM = 22;
const finite = (v: number) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
/** The reference value for a set of values, or null. */
export function lollipopReference(values: readonly number[], ref: LollipopReference): number | null {
  if (ref === null || !values.length) return null;
  if (typeof ref === "number") return Number.isFinite(ref) ? ref : null;
  if (ref === "average") return values.reduce((a, v) => a + v, 0) / values.length;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
/** A ranked lollipop chart with a reference line, highlights, keyboard walk and a data table. */
export const LollipopChart = React.forwardRef<HTMLElement, LollipopChartProps>(function LollipopChart(
  {
    data,
    sort = "desc",
    reference = "average",
    referenceLabel = "Target",
    highlight,
    color,
    belowColor,
    rowHeight = 30,
    dotRadius = 6,
    showValues = true,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Lollipop chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const rowH = Math.max(18, finite(rowHeight) || 30);
  const rows = React.useMemo(() => {
    const clean = data.map((d, i) => ({ ...d, value: finite(d.value), i }));
    if (sort === "desc") clean.sort((a, b) => b.value - a.value);
    else if (sort === "asc") clean.sort((a, b) => a.value - b.value);
    return clean;
  }, [data, sort]);
  const height = PAD_TOP + rows.length * rowH + PAD_BOTTOM;
  const { width } = useChartSize(boxRef, { initialWidth: 640, height });
  const [active, setActive] = React.useState<number | null>(null);
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const values = rows.map((r) => r.value);
  const refValue = lollipopReference(values, reference);
  const lo = Math.min(0, ...values, refValue ?? 0);
  const hi = Math.max(0, ...values, refValue ?? 0);
  const labelW = Math.min(width * 0.38, Math.max(48, ...rows.map((r) => estimateTextWidth(r.label, 12))) + 12);
  const valueW = showValues ? Math.max(36, ...rows.map((r) => estimateTextWidth(fmt(r.value), 11))) + 14 : 10;
  const x = scaleLinear([lo, hi === lo ? lo + 1 : hi], [labelW, Math.max(labelW + 40, width - valueW)], { nice: 5 });
  const ticks = x.ticks(5);
  const zero = x(0);
  const main = color ?? categoricalColor(0);
  const hl = highlight?.length ? new Set(highlight) : null;
  const colorOf = (r: (typeof rows)[number]) => {
    if (hl && !hl.has(r.label)) return withOpacity(main, 0.35);
    if (belowColor && refValue !== null && r.value < refValue) return belowColor;
    return main;
  };
  const refName = typeof reference === "number" ? referenceLabel : reference === "median" ? "Median" : "Average";
  const cur = active !== null ? rows[active] : undefined;
  const readout = cur
    ? `${cur.label}: ${fmt(cur.value)}, rank ${active! + 1} of ${rows.length}${refValue !== null ? `, ${cur.value >= refValue ? "above" : "below"} ${refName.toLowerCase()} ${fmt(refValue)}` : ""}.`
    : "";
  const summary = rows.length
    ? `${rows.length} items. Highest ${rows.reduce((a, r) => (r.value > a.value ? r : a)).label}, lowest ${rows.reduce((a, r) => (r.value < a.value ? r : a)).label}.${refValue !== null ? ` ${refName} ${fmt(refValue)}; ${rows.filter((r) => r.value >= refValue).length} at or above it.` : ""}`
    : `${chartLabel}: no data.`;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!rows.length) return;
    let n = active ?? -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = Math.min(rows.length - 1, n + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = Math.max(0, n - 1);
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = rows.length - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    setActive(n);
  };
  const name = typeof title === "string" ? title : chartLabel;
  return (
    <ChartFigure ref={ref} uid={uid} title={title} description={description} titleAs={titleAs} label={name} summary={summary} {...rest} className={cn("w-full", className)}>
      <div
        ref={boxRef}
        tabIndex={rows.length ? 0 : undefined}
        role={rows.length ? "application" : undefined}
        aria-roledescription={rows.length ? "interactive chart" : undefined}
        aria-label={`${name}. Arrow keys move between rows.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className={cn(blockReset, focusRing, "relative w-full rounded-pui-md")}
        style={{ height }}
      >
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className={cn(blockReset, "block overflow-visible")}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={PAD_TOP - 6} y2={height - PAD_BOTTOM} stroke="var(--pui-border)" strokeDasharray={t === 0 ? undefined : "2 4"} />
              <text x={x(t)} y={height - 6} textAnchor="middle" fontSize={10} fill="var(--pui-muted-foreground)" className="tabular-nums">
                {fmt(t)}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const cy = PAD_TOP + i * rowH + rowH / 2;
            const cx = x(r.value);
            const c = colorOf(r);
            const on = active === i;
            const delay = anim.entrance ? i * 0.04 : 0;
            return (
              <g key={r.key ?? `${r.label}-${r.i}`} onPointerEnter={() => setActive(i)}>
                <rect x={0} y={cy - rowH / 2} width={width} height={rowH} fill={on ? "var(--pui-muted)" : "transparent"} opacity={on ? 0.6 : 1} rx={4} />
                <text x={labelW - 10} y={cy} dy="0.34em" textAnchor="end" fontSize={12} fontWeight={on ? 600 : 500} fill="var(--pui-foreground)">
                  {r.label}
                </text>
                <motion.line
                  x1={zero}
                  y1={cy}
                  y2={cy}
                  stroke={c}
                  strokeWidth={on ? 3 : 2}
                  strokeLinecap="round"
                  initial={anim.entrance ? { x2: zero } : false}
                  animate={{ x2: cx }}
                  transition={anim.reducedMotion ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cy={cy}
                  r={on ? dotRadius + 2 : dotRadius}
                  fill={c}
                  stroke="var(--pui-background)"
                  strokeWidth={2}
                  initial={anim.entrance ? { cx: zero, scale: 0 } : false}
                  animate={{ cx, scale: 1 }}
                  transition={anim.reducedMotion ? { duration: 0 } : { cx: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }, scale: { type: "spring", stiffness: 420, damping: 18, delay: delay + 0.45 } }}
                />
                {showValues ? (
                  <text x={cx + (r.value < 0 ? -(dotRadius + 6) : dotRadius + 6)} y={cy} dy="0.34em" textAnchor={r.value < 0 ? "end" : "start"} fontSize={11} fontWeight={600} fill="var(--pui-muted-foreground)" className="tabular-nums">
                    {fmt(r.value)}
                  </text>
                ) : null}
              </g>
            );
          })}
          {refValue !== null ? (
            <g pointerEvents="none">
              <line x1={x(refValue)} x2={x(refValue)} y1={PAD_TOP - 8} y2={height - PAD_BOTTOM} stroke="var(--pui-foreground)" strokeOpacity={0.55} strokeDasharray="4 3" />
              <text x={x(refValue)} y={PAD_TOP - 12} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--pui-foreground)" className="tabular-nums">
                {refName} {fmt(refValue)}
              </text>
            </g>
          ) : null}
        </svg>
      </div>
      <ChartLiveRegion text={readout} />
      <ChartTable caption={name} columns={["Rank", "Label", "Value"]} rows={rows.map((r, i) => [String(i + 1), r.label, fmt(r.value)])} visible={false} />
    </ChartFigure>
  );
});
