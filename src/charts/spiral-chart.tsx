"use client";
// Spiral chart: a long time series wound onto a spiral, one turn per period (a week of days, a year
// of months), so the same slot in every period lines up on one spoke and seasonality shows at a
// glance. Dots grow and darken with the value. Arrow keys walk in time; Up and Down jump a whole
// period, to compare the same slot across turns.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { sequentialColor } from "./core/color";
import { formatNumber, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
export interface SpiralDatum {
  label: string;
  value: number;
}
export interface SpiralChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  /** Points in time order. */
  data: readonly SpiralDatum[];
  /** Points per turn (2..60), for example 7 for days of the week. Default 7. */
  period?: number;
  /** Spoke labels, one per slot in the period (for example weekday names). */
  periodLabels?: readonly string[];
  /** Largest dot radius in px. Default 11. */
  maxRadius?: number;
  /** Rendered size of the square in px (it scales down to fit). Default 380. */
  size?: number;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Spiral chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}
export interface SpiralPoint {
  x: number;
  y: number;
  r: number;
  t: number;
  slot: number;
  turn: number;
}
const finite = (v: number) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
/** Positions for every point on a spiral in a square of side `size`, centered, starting at 12 o'clock. */
export function spiralLayout(values: readonly number[], period: number, size: number, maxRadius: number): SpiralPoint[] {
  const p = Math.max(2, Math.round(period));
  const c = size / 2;
  const outer = c - 34;
  const inner = Math.min(outer * 0.32, 58);
  const lo = Math.min(0, ...values.map(finite));
  const hi = Math.max(lo + 1e-9, ...values.map(finite));
  const n = values.length;
  return values.map((v, i) => {
    const slot = i % p;
    const a = -Math.PI / 2 + (slot / p) * Math.PI * 2;
    const rad = inner + (outer - inner) * (n > 1 ? i / (n - 1) : 0);
    const t = (finite(v) - lo) / (hi - lo);
    return { x: c + Math.cos(a) * rad, y: c + Math.sin(a) * rad, r: 2 + Math.sqrt(Math.max(0, t)) * (maxRadius - 2), t, slot, turn: Math.floor(i / p) };
  });
}
/** Smooth guide path through the points (Catmull-Rom as cubic Béziers). Empty input gives "M0 0". */
export function spiralPath(points: readonly { x: number; y: number }[]): string {
  if (!points.length) return "M0 0";
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(points[0]!.x)} ${f(points[0]!.y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    d += `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}
/** Mean value per slot, for the summary ("busiest on average"). */
export function slotMeans(values: readonly number[], period: number): number[] {
  const p = Math.max(2, Math.round(period));
  const sum = Array.from({ length: p }, () => 0);
  const cnt = Array.from({ length: p }, () => 0);
  values.forEach((v, i) => {
    sum[i % p] = (sum[i % p] ?? 0) + finite(v);
    cnt[i % p] = (cnt[i % p] ?? 0) + 1;
  });
  return sum.map((s, i) => (cnt[i] ? s / cnt[i] : 0));
}
/** A time series wound onto a spiral, one turn per period, so repeating patterns line up on spokes. */
export const SpiralChart = React.forwardRef<HTMLElement, SpiralChartProps>(function SpiralChart(
  {
    data,
    period = 7,
    periodLabels,
    maxRadius = 11,
    size = 380,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Spiral chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const S = 400;
  const p = Math.max(2, Math.min(60, Math.round(finite(period) || 7)));
  const values = React.useMemo(() => data.map((d) => finite(d.value)), [data]);
  const pts = React.useMemo(() => spiralLayout(values, p, S, Math.max(3, finite(maxRadius) || 11)), [values, p, maxRadius]);
  const guide = React.useMemo(() => spiralPath(pts), [pts]);
  const [active, setActive] = React.useState<number | null>(null);
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const name = typeof title === "string" ? title : chartLabel;
  const slotName = (s: number) => periodLabels?.[s] ?? `slot ${s + 1}`;
  const means = slotMeans(values, p);
  const best = means.indexOf(Math.max(...means));
  const peak = values.length ? values.indexOf(Math.max(...values)) : -1;
  const summary = data.length
    ? `${data.length} points, ${Math.ceil(data.length / p)} turns of ${p}. Highest on average: ${slotName(best)} (${fmt(means[best] ?? 0)}). Peak: ${data[peak]!.label} at ${fmt(values[peak]!)}.`
    : `${chartLabel}: no data.`;
  const cur = active !== null ? data[active] : undefined;
  const readout = cur ? `${cur.label}, ${slotName(active! % p)}: ${fmt(finite(cur.value))}.` : "";
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!data.length) return;
    const last = data.length - 1;
    const i = active ?? -1;
    let n: number;
    if (e.key === "ArrowRight") n = Math.min(last, i + 1);
    else if (e.key === "ArrowLeft") n = Math.max(0, i - 1);
    else if (e.key === "ArrowDown") n = i < 0 ? 0 : i + p <= last ? i + p : i;
    else if (e.key === "ArrowUp") n = i < 0 ? 0 : i - p >= 0 ? i - p : i;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = last;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    setActive(n);
  };
  const c = S / 2;
  const spokeR = c - 16;
  const a = active !== null ? pts[active] : undefined;
  return (
    <ChartFigure ref={ref} uid={uid} title={title} description={description} titleAs={titleAs} label={name} summary={summary} {...rest} className={cn("w-full", className)}>
      <div
        tabIndex={data.length ? 0 : undefined}
        role={data.length ? "application" : undefined}
        aria-roledescription={data.length ? "interactive chart" : undefined}
        aria-label={`${name}. Left and Right move in time, Up and Down jump a whole turn.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className={cn(blockReset, focusRing, "relative mx-auto w-full rounded-pui-md")}
        style={{ maxWidth: Math.max(160, finite(size) || 380) }}
      >
        <svg viewBox={`0 0 ${S} ${S}`} width="100%" aria-hidden="true" className={cn(blockReset, "block overflow-visible")}>
          {Array.from({ length: p }, (_, s) => {
            const ang = -Math.PI / 2 + (s / p) * Math.PI * 2;
            const on = a?.slot === s;
            return (
              <g key={s}>
                <line x1={c} y1={c} x2={c + Math.cos(ang) * (spokeR - 12)} y2={c + Math.sin(ang) * (spokeR - 12)} stroke="var(--pui-border)" strokeWidth={on ? 1.5 : 1} strokeDasharray={on ? undefined : "2 4"} />
                {periodLabels?.[s] ? (
                  <text
                    x={c + Math.cos(ang) * spokeR}
                    y={c + Math.sin(ang) * spokeR}
                    dy="0.34em"
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={on || s === best ? 700 : 500}
                    fill={s === best ? "var(--pui-foreground)" : "var(--pui-muted-foreground)"}
                  >
                    {periodLabels[s]}
                  </text>
                ) : null}
              </g>
            );
          })}
          <motion.path
            d={guide}
            fill="none"
            stroke="var(--pui-muted-foreground)"
            strokeOpacity={0.35}
            strokeWidth={1.25}
            initial={anim.entrance ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={anim.reducedMotion ? { duration: 0 } : { duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
          {pts.map((pt, i) => {
            const on = active === i;
            const sameSlot = a !== undefined && a.slot === pt.slot;
            return (
              <motion.circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                fill={sequentialColor(0.25 + pt.t * 0.75)}
                stroke={on ? "var(--pui-foreground)" : "var(--pui-background)"}
                strokeWidth={on ? 2.5 : 1}
                opacity={a === undefined || sameSlot ? 1 : 0.45}
                onPointerEnter={() => setActive(i)}
                initial={anim.entrance ? { r: 0 } : false}
                animate={{ r: on ? pt.r + 2 : pt.r }}
                transition={anim.reducedMotion ? { duration: 0 } : { duration: 0.4, delay: anim.entrance ? (i / Math.max(1, pts.length)) * 1.1 : 0 }}
              />
            );
          })}
          {a && cur ? (
            <g pointerEvents="none">
              <text x={c} y={c - 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="var(--pui-foreground)" className="tabular-nums">
                {fmt(finite(cur.value))}
              </text>
              <text x={c} y={c + 12} textAnchor="middle" fontSize={11} fill="var(--pui-muted-foreground)">
                {cur.label}
              </text>
            </g>
          ) : null}
        </svg>
      </div>
      <ChartLiveRegion text={readout} />
      <ChartTable caption={name} columns={["Point", "Slot", "Value"]} rows={data.map((d, i) => [d.label, slotName(i % p), fmt(finite(d.value))])} visible={false} />
    </ChartFigure>
  );
});
