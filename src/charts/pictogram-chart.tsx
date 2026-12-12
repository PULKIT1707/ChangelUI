"use client";
// Pictogram chart (isotype): each row is a count drawn as repeated icons, where one icon stands for
// `unit` of something, and the last icon is cut to the remaining fraction. With `outOf` every row
// shows the full set of icons and fills the share ("3 in 10 people"). Rows are keyboard-walkable.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing, listReset } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor } from "./core/color";
import { formatNumber, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
export interface PictogramDatum {
  label: string;
  value: number;
  color?: string;
}
export type PictogramIcon = "person" | "circle" | "square" | "heart" | "drop";
export interface PictogramChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  data: readonly PictogramDatum[];
  /** Value one icon stands for. Default 1. */
  unit?: number;
  /** Show this many icons in every row and fill the value's share. Values are read as counts out of it. */
  outOf?: number;
  /** A preset icon or your own SVG path in a 24 by 24 box. Default "person". */
  icon?: PictogramIcon | (string & {});
  /** Icon size in px. Default 20. */
  iconSize?: number;
  /** Icons per line before wrapping (1..50). Default 10. */
  perRow?: number;
  /** Most icons drawn per row; values above it are capped and noted. Default 200. */
  maxIcons?: number;
  /** One color for every row instead of the categorical palette. */
  color?: string;
  /** Name of what one icon stands for, for the legend and readout. Default "item". */
  unitLabel?: string;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Pictogram chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}
const ICONS: Record<PictogramIcon, string> = {
  person: "M12 2.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4.5 21.5c0-4.6 3.4-8 7.5-8s7.5 3.4 7.5 8Z",
  circle: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z",
  square: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  heart: "M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 9 2.5C21 15 12 20.5 12 20.5Z",
  drop: "M12 2.5S5 10.2 5 14.5a7 7 0 0 0 14 0C19 10.2 12 2.5 12 2.5Z",
};
const finite = (v: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0);
/** Fill (0..1) of every icon in a row: full icons, then the partial one, then empties up to `slots`. */
export function pictogramFills(value: number, unit: number, slots?: number, maxIcons = 200): number[] {
  const u = unit > 0 && Number.isFinite(unit) ? unit : 1;
  const units = finite(value) / u;
  const cap = Math.max(1, Math.round(maxIcons));
  const count = Math.min(cap, slots !== undefined ? Math.max(1, Math.round(slots)) : Math.ceil(units - 1e-9));
  return Array.from({ length: count }, (_, i) => Math.max(0, Math.min(1, units - i)));
}
/** Isotype rows: a count as repeated icons, the last one cut to the remaining fraction. */
export const PictogramChart = React.forwardRef<HTMLElement, PictogramChartProps>(function PictogramChart(
  {
    data,
    unit = 1,
    outOf,
    icon = "person",
    iconSize = 20,
    perRow = 10,
    maxIcons = 200,
    color,
    unitLabel = "item",
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Pictogram chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const [active, setActive] = React.useState<number | null>(null);
  const u = unit > 0 && Number.isFinite(unit) ? unit : 1;
  const d = (ICONS as Record<string, string>)[icon] ?? icon;
  const px = Math.max(8, finite(iconSize) || 20);
  const cols = Math.max(1, Math.min(50, Math.round(perRow)));
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const name = typeof title === "string" ? title : chartLabel;
  const rows = data.map((r, i) => ({
    ...r,
    value: finite(r.value),
    fills: pictogramFills(r.value, outOf !== undefined ? 1 : u, outOf, maxIcons),
    tint: color ?? r.color ?? categoricalColor(i),
  }));
  const describe = (r: (typeof rows)[number]) =>
    outOf !== undefined ? `${r.label}: ${fmt(r.value)} in ${fmt(outOf)}` : `${r.label}: ${fmt(r.value)} (${fmt(r.value / u)} icons, each icon = ${fmt(u)} ${unitLabel})`;
  const top = rows.length ? rows.reduce((a, r) => (r.value > a.value ? r : a)) : undefined;
  const summary = rows.length
    ? `${rows.length} rows${outOf !== undefined ? ` out of ${fmt(outOf)}` : `, one icon = ${fmt(u)} ${unitLabel}`}. Largest: ${describe(top!)}.`
    : `${chartLabel}: no data.`;
  const cur = active !== null ? rows[active] : undefined;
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
  const capped = (r: (typeof rows)[number]) => outOf === undefined && r.value / u > maxIcons;
  return (
    <ChartFigure ref={ref} uid={uid} title={title} description={description} titleAs={titleAs} label={name} summary={summary} {...rest} className={cn("w-full", className)}>
      <div
        tabIndex={rows.length ? 0 : undefined}
        role={rows.length ? "application" : undefined}
        aria-roledescription={rows.length ? "interactive chart" : undefined}
        aria-label={`${name}. Arrow keys move between rows.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className={cn(blockReset, focusRing, "w-full rounded-pui-md")}
      >
        <ul aria-hidden="true" className={cn(listReset, "flex flex-col gap-1")}>
          {rows.map((r, i) => {
            const on = active === i;
            return (
              <li
                key={`${r.label}-${i}`}
                onPointerEnter={() => setActive(i)}
                className={cn(blockReset, "grid grid-cols-[minmax(5rem,9rem)_minmax(0,1fr)_auto] items-center gap-3 rounded-pui-md px-2 py-1.5 transition-colors", on ? "bg-pui-muted" : null)}
                style={{ opacity: active === null || on ? 1 : 0.5 }}
              >
                <span className={cn(blockReset, "truncate text-sm font-medium text-pui-foreground")}>{r.label}</span>
                <span className={cn(blockReset, "grid gap-0.5")} style={{ gridTemplateColumns: `repeat(${cols}, ${px}px)` }}>
                  {r.fills.map((f, k) => {
                    const clip = `${uid}-c${i}-${k}`;
                    return (
                      <motion.svg
                        key={k}
                        width={px}
                        height={px}
                        viewBox="0 0 24 24"
                        className={cn(blockReset, "block")}
                        initial={anim.entrance ? { scale: 0, opacity: 0 } : false}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={anim.reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 22, delay: anim.entrance ? i * 0.08 + k * 0.018 : 0 }}
                      >
                        <path d={d} fill="var(--pui-muted-foreground)" fillOpacity={0.18} />
                        {f > 0 ? (
                          <>
                            {f < 1 ? (
                              <defs>
                                <clipPath id={clip}>
                                  <rect x={0} y={0} width={24 * f} height={24} />
                                </clipPath>
                              </defs>
                            ) : null}
                            <path d={d} fill={r.tint} clipPath={f < 1 ? `url(#${clip})` : undefined} />
                          </>
                        ) : null}
                      </motion.svg>
                    );
                  })}
                </span>
                <span className={cn(blockReset, "text-right text-sm font-semibold tabular-nums text-pui-foreground")}>
                  {fmt(r.value)}
                  {outOf !== undefined ? <span className={cn(blockReset, "font-normal text-pui-muted-foreground")}> / {fmt(outOf)}</span> : null}
                  {capped(r) ? <span className={cn(blockReset, "block text-[11px] font-normal text-pui-muted-foreground")}>capped at {maxIcons} icons</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
        {outOf === undefined ? (
          <p className={cn(blockReset, "mt-2 flex items-center gap-1.5 px-2 text-xs text-pui-muted-foreground")}>
            <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden="true" className={cn(blockReset, "block")}>
              <path d={d} fill="var(--pui-muted-foreground)" />
            </svg>
            = {fmt(u)} {unitLabel}
          </p>
        ) : null}
      </div>
      <ChartLiveRegion text={cur ? `${describe(cur)}.` : ""} />
      <ChartTable caption={name} columns={["Row", "Value"]} rows={rows.map((r) => [r.label, outOf !== undefined ? `${fmt(r.value)} / ${fmt(outOf)}` : fmt(r.value)])} visible={false} />
    </ChartFigure>
  );
});
