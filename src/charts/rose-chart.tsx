"use client";
// Rose (Nightingale polar area) chart: equal-angle wedges whose radius grows with the square root of
// the value, so wedge AREA is proportional to the value and big values are not exaggerated. Good
// for cyclic categories (months, hours, weekdays). Hover or arrow keys select a wedge; the center
// shows its value and a polite live region reads it.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor, sequentialColor, withOpacity } from "./core/color";
import { formatNumber, getNumberFormat, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
export interface RoseDatum {
  label: string;
  value: number;
  key?: string;
}
export interface RoseChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  data: readonly RoseDatum[];
  /** Chart size in px (width and height). Default 320. */
  size?: number;
  /** Inner hole radius as a fraction of the outer radius (0..0.6). Default 0.18. */
  innerRadius?: number;
  /** Gap between wedges in degrees. Default 1.5. */
  padAngle?: number;
  /** Where the first wedge starts, degrees clockwise from 12 o'clock. Default 0. */
  startAngle?: number;
  /** "sequential" shades by value; "categorical" gives each wedge a palette color; or one CSS color. Default "sequential". */
  colors?: string;
  /** Labels around the outside. Default true. */
  showLabels?: boolean;
  /** Reference rings. Default 3. */
  rings?: number;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Rose chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}
const finite = (v: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (r: number, deg: number) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))] as const;
const f = (n: number) => n.toFixed(2);
/** An annular wedge path centered on 0,0; angles in degrees clockwise from 12 o'clock. */
export function wedgePath(r0: number, r1: number, a0: number, a1: number): string {
  if (r1 <= r0 || a1 <= a0) return "M0 0";
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = pt(r1, a0);
  const [x1, y1] = pt(r1, a1);
  const [x2, y2] = pt(r0, a1);
  const [x3, y3] = pt(r0, a0);
  return `M${f(x0)} ${f(y0)} A${f(r1)} ${f(r1)} 0 ${large} 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}${r0 > 0 ? ` A${f(r0)} ${f(r0)} 0 ${large} 0 ${f(x3)} ${f(y3)}` : ""} Z`;
}
/** Outer radius for a value so the wedge area (not radius) is proportional to it. */
export function roseRadius(value: number, max: number, r0: number, r1: number): number {
  if (!(max > 0)) return r0;
  return Math.sqrt(r0 * r0 + (finite(value) / max) * (r1 * r1 - r0 * r0));
}
/** A polar-area chart with area-true wedges, center readout, keyboard walk and a data table. */
export const RoseChart = React.forwardRef<HTMLElement, RoseChartProps>(function RoseChart(
  {
    data,
    size = 320,
    innerRadius = 0.18,
    padAngle = 1.5,
    startAngle = 0,
    colors = "sequential",
    showLabels = true,
    rings = 3,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Rose chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const [active, setActive] = React.useState<number | null>(null);
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const pct = getNumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const S = Math.max(160, Number.isFinite(size) ? size : 320);
  const labelPad = showLabels ? 28 : 6;
  const R = S / 2 - labelPad;
  const r0 = R * Math.min(0.6, Math.max(0, innerRadius));
  const max = Math.max(0, ...data.map((d) => finite(d.value)));
  const total = data.reduce((a, d) => a + finite(d.value), 0);
  const n = data.length;
  const step = n ? 360 / n : 360;
  const pad = Math.min(Math.max(0, padAngle), step * 0.4);
  const colorAt = (i: number, v: number) =>
    colors === "sequential" ? sequentialColor(0.25 + 0.75 * (max ? finite(v) / max : 0)) : colors === "categorical" ? categoricalColor(i) : colors;
  const wedges = data.map((d, i) => {
    const a0 = startAngle + i * step + pad / 2;
    const a1 = startAngle + (i + 1) * step - pad / 2;
    const r1 = roseRadius(d.value, max, r0, R);
    const mid = (a0 + a1) / 2;
    return { ...d, value: finite(d.value), i, a0, a1, r1, mid, d: wedgePath(r0, Math.max(r0 + 0.5, r1), a0, a1), color: colorAt(i, d.value) };
  });
  const cur = active !== null ? wedges[active] : undefined;
  const readout = cur ? `${cur.label}: ${fmt(cur.value)}, ${pct.format(total ? cur.value / total : 0)} of the total.` : "";
  const top = wedges.length ? wedges.reduce((a, w) => (w.value > a.value ? w : a)) : undefined;
  const low = wedges.length ? wedges.reduce((a, w) => (w.value < a.value ? w : a)) : undefined;
  const summary = top && low ? `${n} categories, total ${fmt(total)}. Largest ${top.label} (${fmt(top.value)}), smallest ${low.label} (${fmt(low.value)}).` : `${chartLabel}: no data.`;
  const ringVals = Array.from({ length: Math.max(0, Math.round(rings)) }, (_, k) => (max * (k + 1)) / Math.max(1, Math.round(rings)));
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!n) return;
    let k = active ?? -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") k = (k + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") k = k <= 0 ? n - 1 : k - 1;
    else if (e.key === "Home") k = 0;
    else if (e.key === "End") k = n - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    setActive(k);
  };
  const name = typeof title === "string" ? title : chartLabel;
  return (
    <ChartFigure ref={ref} uid={uid} title={title} description={description} titleAs={titleAs} label={name} summary={summary} {...rest} className={cn("w-full items-center", className)}>
      <div
        tabIndex={n ? 0 : undefined}
        role={n ? "application" : undefined}
        aria-roledescription={n ? "interactive chart" : undefined}
        aria-label={`${name}. Arrow keys move between wedges.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className={cn(blockReset, focusRing, "relative w-full rounded-pui-full")}
        style={{ maxWidth: S }}
      >
        <svg viewBox={`${-S / 2} ${-S / 2} ${S} ${S}`} width="100%" aria-hidden="true" className={cn(blockReset, "block h-auto overflow-visible")}>
          {ringVals.map((v) => (
            <circle key={v} r={roseRadius(v, max, r0, R)} fill="none" stroke="var(--pui-border)" strokeDasharray="2 4" />
          ))}
          {wedges.map((w) => {
            const on = active === w.i;
            const dim = active !== null && !on;
            const [ox, oy] = pt(on ? 6 : 0, w.mid);
            return (
              <motion.path
                key={w.key ?? `${w.label}-${w.i}`}
                d={w.d}
                fill={dim ? withOpacity(w.color, 0.35) : w.color}
                stroke="var(--pui-background)"
                strokeWidth={1}
                style={{ transformBox: "view-box", originX: 0.5, originY: 0.5, transition: "fill 180ms" }}
                onPointerEnter={() => setActive(w.i)}
                initial={anim.entrance ? { scale: 0, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1, x: ox, y: oy }}
                transition={
                  anim.reducedMotion
                    ? { duration: 0 }
                    : { scale: { type: "spring", stiffness: 200, damping: 22, delay: anim.entrance ? w.i * 0.04 : 0 }, opacity: { duration: 0.2, delay: anim.entrance ? w.i * 0.04 : 0 }, x: { type: "spring", stiffness: 400, damping: 30 }, y: { type: "spring", stiffness: 400, damping: 30 } }
                }
              />
            );
          })}
          {showLabels
            ? wedges.map((w) => {
                const [lx, ly] = pt(R + 14, w.mid);
                const anchor = Math.abs(lx) < 6 ? "middle" : lx > 0 ? "start" : "end";
                return (
                  <text
                    key={`l-${w.i}`}
                    x={lx}
                    y={ly}
                    dy="0.34em"
                    textAnchor={anchor}
                    fontSize={10.5}
                    fontWeight={active === w.i ? 700 : 500}
                    fill={active === w.i ? "var(--pui-foreground)" : "var(--pui-muted-foreground)"}
                  >
                    {w.label}
                  </text>
                );
              })
            : null}
          {r0 > 18 ? (
            <g pointerEvents="none">
              <text y={-5} dy="0.34em" textAnchor="middle" fontSize={Math.min(16, r0 * 0.42)} fontWeight={700} fill="var(--pui-foreground)" className="tabular-nums">
                {cur ? fmt(cur.value) : fmt(total)}
              </text>
              <text y={Math.min(12, r0 * 0.34)} dy="0.34em" textAnchor="middle" fontSize={Math.min(10, r0 * 0.26)} fill="var(--pui-muted-foreground)">
                {cur ? cur.label : "Total"}
              </text>
            </g>
          ) : null}
        </svg>
      </div>
      <ChartLiveRegion text={readout} />
      <ChartTable caption={name} columns={["Category", "Value", "Share"]} rows={wedges.map((w) => [w.label, fmt(w.value), pct.format(total ? w.value / total : 0)])} visible={false} />
    </ChartFigure>
  );
});
