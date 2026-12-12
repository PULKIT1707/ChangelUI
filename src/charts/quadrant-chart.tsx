"use client";
// Quadrant chart: a 2x2 matrix (impact vs effort, value vs risk) with named quadrants, tinted
// backgrounds and labelled points. Points are keyboard-walkable with a readout that names the
// quadrant; in editable mode they can be dragged, or nudged with Shift + arrow keys.
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, focusRing } from "../lib/styles";
import { ChartLiveRegion } from "./core/a11y";
import { categoricalColor, withOpacity } from "./core/color";
import { formatNumber, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { scaleLinear } from "./core/scale";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";
import { useChartSize } from "./core/use-chart-size";

export interface QuadrantDatum {
  label: string;
  x: number;
  y: number;
  key?: string;
}

/** Quadrant names in reading order: top-left, top-right, bottom-left, bottom-right. */
export type QuadrantNames = readonly [string, string, string, string];

export interface QuadrantChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title" | "onChange"> {
  data: readonly QuadrantDatum[];
  /** Horizontal axis name. Default "x". */
  xLabel?: string;
  /** Vertical axis name. Default "y". */
  yLabel?: string;
  /** Default [0, 10]. */
  xDomain?: readonly [number, number];
  /** Default [0, 10]. */
  yDomain?: readonly [number, number];
  /** Where the quadrants split. Default the middle of each domain. */
  split?: { x?: number; y?: number };
  /** Quadrant names, top-left first. Default ["Top left", "Top right", "Bottom left", "Bottom right"]. */
  quadrants?: QuadrantNames;
  /** Quadrant colors in the same order. Default four chart colors. */
  colors?: readonly [string, string, string, string];
  /** Point labels next to the dots. Default true. */
  showLabels?: boolean;
  /** Points can be dragged or moved with Shift + arrows. Default false. */
  editable?: boolean;
  /** Fires while a point moves in editable mode. */
  onPointChange?: (key: string, next: { x: number; y: number }) => void;
  /** Plot height in px. Default 380. */
  height?: number;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Quadrant chart". */
  chartLabel?: string;
  animation?: ChartAnimation;
}

const PAD = { top: 12, right: 16, bottom: 34, left: 40 };
const DEFAULT_NAMES: QuadrantNames = ["Top left", "Top right", "Bottom left", "Bottom right"];

/** Which quadrant (0 top-left .. 3 bottom-right) a point falls in. Points on a split line go right or up. */
export function quadrantOf(x: number, y: number, sx: number, sy: number): 0 | 1 | 2 | 3 {
  const right = x >= sx;
  const top = y >= sy;
  return top ? (right ? 1 : 0) : right ? 3 : 2;
}

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));

/** A 2x2 prioritization matrix with named, tinted quadrants, keyboard walk and optional dragging. */
export const QuadrantChart = React.forwardRef<HTMLElement, QuadrantChartProps>(function QuadrantChart(
  {
    data,
    xLabel = "x",
    yLabel = "y",
    xDomain = [0, 10],
    yDomain = [0, 10],
    split,
    quadrants = DEFAULT_NAMES,
    colors,
    showLabels = true,
    editable = false,
    onPointChange,
    height = 380,
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Quadrant chart",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const h = Math.max(200, Number.isFinite(height) ? height : 380);
  const { width } = useChartSize(boxRef, { initialWidth: 640, height: h });
  const [active, setActive] = React.useState<number | null>(null);
  const [drag, setDrag] = React.useState<number | null>(null);
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 1 }, locale);
  const pal = colors ?? [categoricalColor(1), categoricalColor(0), categoricalColor(3), categoricalColor(2)];
  const sx = split?.x ?? (xDomain[0] + xDomain[1]) / 2;
  const sy = split?.y ?? (yDomain[0] + yDomain[1]) / 2;
  const x = scaleLinear(xDomain, [PAD.left, Math.max(PAD.left + 60, width - PAD.right)]);
  const y = scaleLinear(yDomain, [h - PAD.bottom, PAD.top]);
  const pts = React.useMemo(
    () => data.map((d, i) => ({ ...d, key: d.key ?? `${d.label}-${i}`, x: Number.isFinite(d.x) ? d.x : 0, y: Number.isFinite(d.y) ? d.y : 0 })),
    [data],
  );
  const order = React.useMemo(
    () => pts.map((_, i) => i).sort((a, b) => quadrantOf(pts[a]!.x, pts[a]!.y, sx, sy) - quadrantOf(pts[b]!.x, pts[b]!.y, sx, sy) || pts[b]!.y - pts[a]!.y),
    [pts, sx, sy],
  );
  const name = typeof title === "string" ? title : chartLabel;
  const cur = active !== null ? pts[active] : undefined;
  const readout = cur ? `${cur.label}: ${xLabel} ${fmt(cur.x)}, ${yLabel} ${fmt(cur.y)}, in ${quadrants[quadrantOf(cur.x, cur.y, sx, sy)]}.` : "";
  const counts = [0, 0, 0, 0];
  for (const p of pts) counts[quadrantOf(p.x, p.y, sx, sy)]! += 1;
  const summary = pts.length
    ? `${pts.length} points by ${xLabel} and ${yLabel}. ${quadrants.map((q, i) => `${q}: ${counts[i]}`).join(", ")}.`
    : `${chartLabel}: no data.`;
  const move = (i: number, nx: number, ny: number) => {
    const p = pts[i];
    if (!p) return;
    onPointChange?.(p.key, { x: Math.round(clamp(nx, xDomain[0], xDomain[1]) * 10) / 10, y: Math.round(clamp(ny, yDomain[0], yDomain[1]) * 10) / 10 });
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!pts.length) return;
    if (editable && e.shiftKey && active !== null && e.key.startsWith("Arrow")) {
      const p = pts[active]!;
      const stepX = (xDomain[1] - xDomain[0]) / 20;
      const stepY = (yDomain[1] - yDomain[0]) / 20;
      e.preventDefault();
      if (e.key === "ArrowLeft") move(active, p.x - stepX, p.y);
      else if (e.key === "ArrowRight") move(active, p.x + stepX, p.y);
      else if (e.key === "ArrowUp") move(active, p.x, p.y + stepY);
      else move(active, p.x, p.y - stepY);
      return;
    }
    const at = active === null ? -1 : order.indexOf(active);
    let n = at;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = Math.min(order.length - 1, at + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = Math.max(0, at - 1);
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = order.length - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    setActive(order[n]!);
  };
  const fromPointer = (e: React.PointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    const px = ((e.clientX - r.left) / r.width) * width;
    const py = ((e.clientY - r.top) / r.height) * h;
    return { x: x.invert(px), y: y.invert(py) };
  };
  const X0 = x(xDomain[0]);
  const X1 = x(xDomain[1]);
  const Y0 = y(yDomain[1]);
  const Y1 = y(yDomain[0]);
  const SX = x(clamp(sx, xDomain[0], xDomain[1]));
  const SY = y(clamp(sy, yDomain[0], yDomain[1]));
  const cells = [
    { x: X0, y: Y0, w: SX - X0, h: SY - Y0, ax: X0 + 10, ay: Y0 + 18, anchor: "start" as const },
    { x: SX, y: Y0, w: X1 - SX, h: SY - Y0, ax: X1 - 10, ay: Y0 + 18, anchor: "end" as const },
    { x: X0, y: SY, w: SX - X0, h: Y1 - SY, ax: X0 + 10, ay: Y1 - 10, anchor: "start" as const },
    { x: SX, y: SY, w: X1 - SX, h: Y1 - SY, ax: X1 - 10, ay: Y1 - 10, anchor: "end" as const },
  ];
  return (
    <ChartFigure ref={ref} uid={uid} title={title} description={description} titleAs={titleAs} label={name} summary={summary} {...rest} className={cn("w-full", className)}>
      <div
        ref={boxRef}
        tabIndex={pts.length ? 0 : undefined}
        role={pts.length ? "application" : undefined}
        aria-roledescription={pts.length ? "interactive chart" : undefined}
        aria-label={`${name}. Arrow keys move between points${editable ? "; Shift + arrows move the selected point" : ""}.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className={cn(blockReset, focusRing, "relative w-full touch-none rounded-pui-md")}
        style={{ height: h }}
      >
        <svg
          ref={svgRef}
          width="100%"
          height={h}
          viewBox={`0 0 ${width} ${h}`}
          aria-hidden="true"
          className={cn(blockReset, "block overflow-visible")}
          onPointerMove={(e) => {
            if (drag === null) return;
            const p = fromPointer(e);
            if (p) move(drag, p.x, p.y);
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
        >
          {cells.map((c, i) => (
            <g key={i}>
              <rect x={c.x} y={c.y} width={Math.max(0, c.w)} height={Math.max(0, c.h)} fill={withOpacity(pal[i]!, 0.09)} />
              {quadrants[i] ? (
                <text x={c.ax} y={c.ay} textAnchor={c.anchor} fontSize={11} fontWeight={700} letterSpacing="0.06em" fill={pal[i]} style={{ textTransform: "uppercase" }}>
                  {quadrants[i]} · {counts[i]}
                </text>
              ) : null}
            </g>
          ))}
          <line x1={SX} x2={SX} y1={Y0} y2={Y1} stroke="var(--pui-border)" strokeWidth={1.5} />
          <line x1={X0} x2={X1} y1={SY} y2={SY} stroke="var(--pui-border)" strokeWidth={1.5} />
          <rect x={X0} y={Y0} width={Math.max(0, X1 - X0)} height={Math.max(0, Y1 - Y0)} fill="none" stroke="var(--pui-border)" rx={6} />
          <text x={(X0 + X1) / 2} y={h - 8} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--pui-muted-foreground)">
            {xLabel} →
          </text>
          <text transform={`translate(14 ${(Y0 + Y1) / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--pui-muted-foreground)">
            {yLabel} →
          </text>
          {pts.map((p, i) => {
            const q = quadrantOf(p.x, p.y, sx, sy);
            const cx = x(clamp(p.x, xDomain[0], xDomain[1]));
            const cy = y(clamp(p.y, yDomain[0], yDomain[1]));
            const on = active === i;
            const flip = cx > X1 - 110;
            return (
              <g
                key={p.key}
                onPointerEnter={() => setActive(i)}
                onPointerDown={(e) => {
                  if (!editable) return;
                  e.preventDefault();
                  (e.currentTarget.ownerSVGElement ?? e.currentTarget).setPointerCapture?.(e.pointerId);
                  setActive(i);
                  setDrag(i);
                }}
                style={{ cursor: editable ? (drag === i ? "grabbing" : "grab") : undefined }}
              >
                <motion.circle
                  r={on ? 9 : 7}
                  fill={pal[q]}
                  stroke="var(--pui-background)"
                  strokeWidth={2}
                  initial={anim.entrance ? { cx, cy, scale: 0 } : false}
                  animate={{ cx, cy, scale: 1 }}
                  transition={
                    anim.reducedMotion || drag === i ? { duration: 0 } : { scale: { type: "spring", stiffness: 420, damping: 18, delay: anim.entrance ? i * 0.04 : 0 }, default: { type: "spring", stiffness: 300, damping: 30 } }
                  }
                />
                {on ? <circle cx={cx} cy={cy} r={14} fill="none" stroke={pal[q]} strokeOpacity={0.5} strokeWidth={2} /> : null}
                {showLabels || on ? (
                  <text x={cx + (flip ? -12 : 12)} y={cy} dy="0.34em" textAnchor={flip ? "end" : "start"} fontSize={11.5} fontWeight={on ? 700 : 500} fill="var(--pui-foreground)" paintOrder="stroke" stroke="var(--pui-background)" strokeWidth={3} strokeLinejoin="round">
                    {p.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
      <ChartLiveRegion text={readout} />
      <ChartTable caption={name} columns={["Point", xLabel, yLabel, "Quadrant"]} rows={pts.map((p) => [p.label, fmt(p.x), fmt(p.y), quadrants[quadrantOf(p.x, p.y, sx, sy)]])} visible={false} />
    </ChartFigure>
  );
});
