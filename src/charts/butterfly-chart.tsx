"use client";
// Butterfly chart: two groups compared row by row, with bars growing left and right from a shared
// label column (a population pyramid is the classic case). Each side can show a faint "ghost" of
// the other side's value, so the difference is visible without reading numbers. Rows are
// keyboard-walkable with a spoken readout of both values and the gap.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor } from "./core/color";
import { estimateTextWidth, formatNumber, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { scaleLinear } from "./core/scale";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
import { useChartSize } from "./core/use-chart-size";

export interface ButterflyDatum {
  label: string;
  left: number;
  right: number;
  key?: string;
}

export interface ButterflyChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  data: readonly ButterflyDatum[];
  /** Name of the left group. Default "Left". */
  leftLabel?: string;
  /** Name of the right group. Default "Right". */
  rightLabel?: string;
  /** Default the first chart color. */
  leftColor?: string;
  /** Default the second chart color. */
  rightColor?: string;
  /** Show each side as a share of that side's total. Default false. */
  percent?: boolean;
  /** Draw the other side's value as a faint outline on each side. Default true. */
  ghost?: boolean;
  /** Value labels at the bar ends. Default true. */
  showValues?: boolean;
  /** Row height in px. Default 26. */
  rowHeight?: number;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Butterfly chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}

const PAD_TOP = 28;
const PAD_BOTTOM = 8;
const finite = (v: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0);

/** Rows with plotted values: raw, or each side as a percentage of its own total. */
export function butterflyValues(data: readonly ButterflyDatum[], percent: boolean): { label: string; key: string; l: number; r: number }[] {
  const lt = data.reduce((a, d) => a + finite(d.left), 0) || 1;
  const rt = data.reduce((a, d) => a + finite(d.right), 0) || 1;
  return data.map((d, i) => ({
    label: d.label,
    key: d.key ?? `${d.label}-${i}`,
    l: percent ? (finite(d.left) / lt) * 100 : finite(d.left),
    r: percent ? (finite(d.right) / rt) * 100 : finite(d.right),
  }));
}

/** Two groups compared row by row from a shared center label column, with ghost marks for the gap. */
export const ButterflyChart = React.forwardRef<HTMLElement, ButterflyChartProps>(function ButterflyChart(
  {
    data,
    leftLabel = "Left",
    rightLabel = "Right",
    leftColor,
    rightColor,
    percent = false,
    ghost = true,
    showValues = true,
    rowHeight = 26,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Butterfly chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const rowH = Math.max(16, Number.isFinite(rowHeight) ? rowHeight : 26);
  const rows = React.useMemo(() => butterflyValues(data, percent), [data, percent]);
  const height = PAD_TOP + rows.length * rowH + PAD_BOTTOM;
  const { width } = useChartSize(boxRef, { initialWidth: 640, height });
  const [active, setActive] = React.useState<number | null>(null);
  const fmt = (v: number) => (percent ? `${formatNumber(v, { maximumFractionDigits: 1 }, locale)}%` : formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale));
  const lc = leftColor ?? categoricalColor(0);
  const rc = rightColor ?? categoricalColor(1);
  const hi = Math.max(1, ...rows.map((r) => Math.max(r.l, r.r)));
  const labelW = Math.min(width * 0.3, Math.max(40, ...rows.map((r) => estimateTextWidth(r.label, 12))) + 20);
  const valueW = showValues ? Math.max(30, ...rows.map((r) => Math.max(estimateTextWidth(fmt(r.l), 11), estimateTextWidth(fmt(r.r), 11)))) + 10 : 4;
  const mid = width / 2;
  const half = Math.max(30, mid - labelW / 2 - valueW);
  const len = scaleLinear([0, hi], [0, half]);
  const lx = mid - labelW / 2;
  const rx = mid + labelW / 2;
  const barH = Math.max(6, rowH * 0.68);
  const name = typeof title === "string" ? title : chartLabel;
  const cur = active !== null ? rows[active] : undefined;
  const gap = (r: (typeof rows)[number]) => {
    const d = r.r - r.l;
    if (Math.abs(d) < 1e-9) return "even";
    return `${d > 0 ? rightLabel : leftLabel} ahead by ${percent ? `${formatNumber(Math.abs(d), { maximumFractionDigits: 1 }, locale)} points` : fmt(Math.abs(d))}`;
  };
  const readout = cur ? `${cur.label}: ${leftLabel} ${fmt(cur.l)}, ${rightLabel} ${fmt(cur.r)}, ${gap(cur)}.` : "";
  const biggest = rows.length ? rows.reduce((a, r) => (Math.abs(r.r - r.l) > Math.abs(a.r - a.l) ? r : a)) : undefined;
  const summary = rows.length
    ? `${rows.length} rows comparing ${leftLabel} and ${rightLabel}${percent ? " as shares of each total" : ""}. Biggest gap at ${biggest!.label}: ${gap(biggest!)}.`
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
  const ease = [0.22, 1, 0.36, 1] as const;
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
          <g fontSize={11} fontWeight={600}>
            <rect x={lx - 14} y={6} width={10} height={10} rx={3} fill={lc} />
            <text x={lx - 20} y={11} dy="0.34em" textAnchor="end" fill="var(--pui-foreground)">
              {leftLabel}
            </text>
            <rect x={rx + 4} y={6} width={10} height={10} rx={3} fill={rc} />
            <text x={rx + 20} y={11} dy="0.34em" fill="var(--pui-foreground)">
              {rightLabel}
            </text>
          </g>
          {rows.map((r, i) => {
            const cy = PAD_TOP + i * rowH + rowH / 2;
            const on = active === i;
            const wl = len(r.l);
            const wr = len(r.r);
            const delay = anim.entrance ? i * 0.035 : 0;
            const t = anim.reducedMotion ? { duration: 0 } : { duration: 0.6, delay, ease };
            const dim = active !== null && !on ? 0.45 : 1;
            return (
              <g key={r.key} onPointerEnter={() => setActive(i)}>
                <rect x={0} y={cy - rowH / 2} width={width} height={rowH} rx={4} fill={on ? "var(--pui-muted)" : "transparent"} opacity={0.6} />
                {ghost ? (
                  <>
                    <rect x={lx - len(r.r)} y={cy - barH / 2} width={len(r.r)} height={barH} rx={3} fill="none" stroke={rc} strokeOpacity={0.55} strokeDasharray="3 2" />
                    <rect x={rx} y={cy - barH / 2} width={len(r.l)} height={barH} rx={3} fill="none" stroke={lc} strokeOpacity={0.55} strokeDasharray="3 2" />
                  </>
                ) : null}
                <motion.rect
                  y={cy - barH / 2}
                  height={barH}
                  rx={3}
                  fill={lc}
                  opacity={dim}
                  initial={anim.entrance ? { x: lx, width: 0 } : false}
                  animate={{ x: lx - wl, width: wl }}
                  transition={t}
                />
                <motion.rect
                  x={rx}
                  y={cy - barH / 2}
                  height={barH}
                  rx={3}
                  fill={rc}
                  opacity={dim}
                  initial={anim.entrance ? { width: 0 } : false}
                  animate={{ width: wr }}
                  transition={t}
                />
                <text x={mid} y={cy} dy="0.34em" textAnchor="middle" fontSize={12} fontWeight={on ? 700 : 500} fill="var(--pui-foreground)">
                  {r.label}
                </text>
                {showValues ? (
                  <g fontSize={11} fontWeight={600} fill="var(--pui-muted-foreground)" className="tabular-nums">
                    <text x={lx - Math.max(wl, ghost ? len(r.r) : 0) - 6} y={cy} dy="0.34em" textAnchor="end">
                      {fmt(r.l)}
                    </text>
                    <text x={rx + Math.max(wr, ghost ? len(r.l) : 0) + 6} y={cy} dy="0.34em">
                      {fmt(r.r)}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <ChartLiveRegion text={readout} />
      <ChartTable caption={name} columns={["Row", leftLabel, rightLabel]} rows={rows.map((r) => [r.label, fmt(r.l), fmt(r.r)])} visible={false} />
    </ChartFigure>
  );
});
