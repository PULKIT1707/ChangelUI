"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface AllocationSegment {
  id: string;
  label: string;
  /** CSS color. Default: the chart palette (--pui-chart-1..8) in order. */
  color?: string;
}

export interface AllocationBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  segments: readonly AllocationSegment[];
  /** Shares in units of `step`, one per segment, summing to `max`. */
  value?: readonly number[];
  defaultValue?: readonly number[];
  onValueChange?: (value: number[]) => void;
  /** The sum every split keeps. Default 100 (percent). */
  max?: number;
  /** Arrow-key and drag increment. Default 1. */
  step?: number;
  /** Smallest share a segment can shrink to. Default 0. */
  minShare?: number;
  /** Amount the whole bar stands for, e.g. a 12000 budget; the legend shows each share of it. */
  total?: number;
  /** Formats `total`-based amounts. Default: rounded, with thousands separators. */
  formatAmount?: (amount: number) => string;
  /** Accessible name of the whole control. Default "Allocation". */
  label?: string;
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString("en-US");

function evenSplit(n: number, max: number, step: number): number[] {
  const units = Math.round(max / step);
  const base = Math.floor(units / n);
  return Array.from({ length: n }, (_, i) => (base + (i < units - base * n ? 1 : 0)) * step);
}

/**
 * Splits a fixed total (100%, a budget, traffic) across segments in one stacked bar. Dragging a
 * divider or pressing the arrow keys on it moves share between its two neighbours, so the parts
 * always add up and nobody fights a "must total 100%" error.
 */
export const AllocationBar = React.forwardRef<HTMLDivElement, AllocationBarProps>(function AllocationBar(
  {
    segments,
    value: valueProp,
    defaultValue,
    onValueChange,
    max = 100,
    step = 1,
    minShare = 0,
    total,
    formatAmount = defaultFormat,
    label = "Allocation",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [fallback] = React.useState(() => evenSplit(segments.length, max, step));
  const [value, setValue] = useControllableState<readonly number[]>({
    value: valueProp,
    defaultValue: defaultValue ?? fallback,
    onChange: onValueChange as ((v: readonly number[]) => void) | undefined,
    name: "value",
  });
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState<number | null>(null);
  const colors = segments.map((s, i) => s.color ?? `var(--pui-chart-${(i % 8) + 1})`);
  const pct = (v: number) => (max ? (v / max) * 100 : 0);
  const snap = (v: number) => Math.round(v / step) * step;

  /** Moves divider i (between segment i and i+1) so that segment i ends at `boundary`. */
  const moveDivider = (i: number, boundary: number) => {
    const before = value.slice(0, i).reduce((a, b) => a + b, 0);
    const pair = (value[i] ?? 0) + (value[i + 1] ?? 0);
    const left = Math.min(Math.max(snap(boundary - before), minShare), pair - minShare);
    if (left === value[i]) return;
    const next = [...value];
    next[i] = left;
    next[i + 1] = Number((pair - left).toFixed(6));
    setValue(next);
  };

  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    const boundary = value.slice(0, i + 1).reduce((a, b) => a + b, 0);
    const big = step * 10;
    const map: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: big,
      PageDown: -big,
      Home: -Infinity,
      End: Infinity,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const d = map[e.key] ?? 0;
    moveDivider(i, Number.isFinite(d) ? boundary + d : d > 0 ? max : 0);
  };

  const onPointerDown = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(i);
  };
  const onPointerMove = (i: number) => (e: React.PointerEvent) => {
    if (dragging !== i || !trackRef.current) return;
    const r = trackRef.current.getBoundingClientRect();
    if (!r.width) return;
    moveDivider(i, ((e.clientX - r.left) / r.width) * max);
  };
  const endDrag = () => setDragging(null);

  const spring = reduced || dragging !== null ? { duration: 0 } : springs.snappy;
  const ends = value.map((_, i) => value.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...props}
      data-state={dragging !== null ? "dragging" : "idle"}
      className={cn(blockReset, "flex w-full flex-col gap-3 text-sm text-pui-foreground", className)}
    >
      <div ref={trackRef} className={cn(blockReset, "relative h-10 w-full select-none")}>
        <div className={cn(blockReset, "absolute inset-0 flex overflow-hidden rounded-pui-md bg-pui-muted")}>
          {segments.map((s, i) => (
            <motion.div
              key={s.id}
              aria-hidden="true"
              data-segment={s.id}
              initial={false}
              animate={{ width: `${pct(value[i] ?? 0)}%` }}
              transition={spring}
              style={{ backgroundColor: colors[i] }}
              className={cn(blockReset, "relative h-full overflow-hidden")}
            >
              <span
                className={cn(
                  blockReset,
                  "absolute inset-0 grid place-items-center truncate px-1 text-xs font-semibold text-pui-primary-foreground tabular-nums [text-shadow:0_1px_2px_color-mix(in_oklab,var(--pui-foreground)_35%,transparent)]",
                )}
              >
                {pct(value[i] ?? 0) >= 9 ? `${Math.round(pct(value[i] ?? 0))}%` : ""}
              </span>
            </motion.div>
          ))}
        </div>
        {segments.slice(0, -1).map((s, i) => {
          const acc = ends[i] ?? 0;
          const nextSeg = segments[i + 1];
          const pair = (value[i] ?? 0) + (value[i + 1] ?? 0);
          const before = acc - (value[i] ?? 0);
          return (
            <motion.div
              key={s.id}
              role="slider"
              tabIndex={0}
              aria-label={`Split between ${s.label} and ${nextSeg?.label ?? ""}`}
              aria-valuemin={before + minShare}
              aria-valuemax={before + pair - minShare}
              aria-valuenow={acc}
              aria-valuetext={`${s.label} ${Math.round(pct(value[i] ?? 0))}%, ${nextSeg?.label ?? ""} ${Math.round(pct(value[i + 1] ?? 0))}%`}
              aria-orientation="horizontal"
              data-dragging={dragging === i ? "" : undefined}
              onKeyDown={onKey(i)}
              onPointerDown={onPointerDown(i)}
              onPointerMove={onPointerMove(i)}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              initial={false}
              animate={{ left: `${pct(acc)}%` }}
              transition={spring}
              className={cn(
                blockReset,
                focusRing,
                "group absolute top-1/2 z-10 grid h-12 w-5 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-pui-sm",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  blockReset,
                  "block h-full w-1 rounded-full bg-pui-background shadow-pui-sm ring-1 ring-pui-border transition-transform group-hover:scale-x-150 group-data-[dragging]:scale-x-150",
                )}
              />
            </motion.div>
          );
        })}
      </div>
      <ul aria-label={`${label} breakdown`} className={cn(listReset, "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2")}>
        {segments.map((s, i) => (
          <li
            key={s.id}
            className={cn(blockReset, "flex items-center gap-2 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 py-1.5")}
          >
            <span aria-hidden="true" className={cn(blockReset, "size-2.5 shrink-0 rounded-full")} style={{ backgroundColor: colors[i] }} />
            <span className={cn(blockReset, "min-w-0 flex-1 truncate")}>{s.label}</span>
            <span className={cn(blockReset, "flex flex-col items-end leading-tight tabular-nums")}>
              <span className={cn(blockReset, "font-medium")}>{Math.round(pct(value[i] ?? 0) * 10) / 10}%</span>
              {total !== undefined ? (
                <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
                  {formatAmount(((value[i] ?? 0) / max) * total)}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
});
