"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { toIdPart } from "../lib/ids";
import { durations, easings } from "../lib/motion";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type SketchLoaderShape = "scribble" | "spiral" | "star";

export interface SketchLoaderProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** Progress from 0 to 1. Leave undefined for an indeterminate loader that draws and erases. */
  value?: number;
  /** Stage labels shown under the drawing, e.g. ["Reading files", "Drafting", "Polishing"]. */
  stages?: readonly string[];
  /** Current stage index. Default: derived from `value` (equal slices), or cycles when indeterminate. */
  stage?: number;
  /** Accessible name of the progress bar. Default "Working". */
  label?: string;
  /** What gets sketched. Default "scribble". */
  shape?: SketchLoaderShape;
  /** Drawing size in px. Default 96. */
  size?: number;
  /** Seconds per draw/erase loop when indeterminate. Default 2.4. */
  duration?: number;
}

/** Wobbly hand-drawn path in a 100x100 box, seeded so the server and client draw the same line. */
function sketchPath(shape: SketchLoaderShape): string {
  const rand = mulberry32(shape === "star" ? 11 : shape === "spiral" ? 29 : 47);
  const pts: [number, number][] = [];
  if (shape === "star") {
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 === 0 ? 42 : 18) + (rand() - 0.5) * 4;
      pts.push([50 + Math.cos(a) * r, 52 + Math.sin(a) * r]);
    }
  } else {
    const turns = shape === "spiral" ? 2.6 : 1.15;
    const steps = shape === "spiral" ? 44 : 26;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = -Math.PI / 2 + t * turns * Math.PI * 2;
      const r = shape === "spiral" ? 6 + t * 36 : 36 + (rand() - 0.5) * 7 + Math.sin(t * 9) * 2;
      pts.push([50 + Math.cos(a) * r + (rand() - 0.5) * 2, 50 + Math.sin(a) * r + (rand() - 0.5) * 2]);
    }
  }
  // Catmull-Rom to cubic Bezier for a smooth but uneven pencil line.
  let d = `M${(pts[0]?.[0] ?? 0).toFixed(2)} ${(pts[0]?.[1] ?? 0).toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i] ?? [0, 0];
    const p1 = pts[i] ?? [0, 0];
    const p2 = pts[i + 1] ?? p1;
    const p3 = pts[i + 2] ?? p2;
    const k = shape === "star" ? 0.04 : 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C${c1[0]?.toFixed(2)} ${c1[1]?.toFixed(2)} ${c2[0]?.toFixed(2)} ${c2[1]?.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

/**
 * A loader for long waits (exports, uploads, AI generation) that sketches a hand-drawn line as work
 * progresses, with named stages so people can see what is happening instead of staring at a
 * spinner. Determinate when `value` is set, otherwise it draws and erases in a loop. It is a real
 * progressbar (aria-valuenow and aria-valuetext with the stage) and stage changes are announced
 * politely. Reduced motion shows the line at its progress (or fully drawn) without the loop.
 */
export const SketchLoader = React.forwardRef<HTMLDivElement, SketchLoaderProps>(function SketchLoader(
  { value, stages, stage, label = "Working", shape = "scribble", size = 96, duration = 2.4, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const uid = toIdPart(React.useId());
  const d = React.useMemo(() => sketchPath(shape), [shape]);
  const determinate = typeof value === "number" && Number.isFinite(value);
  const progress = determinate ? Math.min(1, Math.max(0, value)) : 0;
  const list = stages ?? [];
  const [cycle, setCycle] = React.useState(0);
  React.useEffect(() => {
    if (determinate || stage !== undefined || list.length < 2) return;
    const timer = window.setInterval(() => setCycle((c) => c + 1), duration * 1000);
    return () => window.clearInterval(timer);
  }, [determinate, stage, list.length, duration]);
  const index =
    list.length === 0
      ? -1
      : Math.min(
          list.length - 1,
          Math.max(0, stage ?? (determinate ? Math.floor(progress * list.length) : cycle % list.length)),
        );
  const current = index >= 0 ? list[index] : undefined;
  const done = determinate && progress >= 1;
  const percent = Math.round(progress * 100);
  const valueText = [current, determinate ? `${percent}%` : undefined].filter(Boolean).join(", ");
  const pencil = `${uid}-pencil`;
  return (
    <div
      ref={ref}
      data-state={done ? "complete" : determinate ? "determinate" : "indeterminate"}
      {...props}
      className={cn(blockReset, "inline-flex flex-col items-center gap-3 text-pui-foreground", className)}
    >
      <span
        role="progressbar"
        aria-label={label}
        aria-valuemin={determinate ? 0 : undefined}
        aria-valuemax={determinate ? 100 : undefined}
        aria-valuenow={determinate ? percent : undefined}
        aria-valuetext={valueText || undefined}
        className="block"
      >
      <svg aria-hidden="true" viewBox="0 0 100 100" width={size} height={size} className="overflow-visible">
        <defs>
          <filter id={pencil} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" />
          </filter>
        </defs>
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1.5 3" className="text-pui-border" />
        <motion.path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${pencil})`}
          className={done ? "text-pui-success" : "text-pui-primary"}
          initial={false}
          animate={
            determinate || reduced
              ? { pathLength: determinate ? Math.max(progress, 0.001) : 1, pathOffset: 0 }
              : { pathLength: [0.001, 1, 1], pathOffset: [0, 0, 1] }
          }
          transition={
            determinate || reduced
              ? { duration: reduced ? 0 : durations.page, ease: easings.out }
              : { duration, times: [0, 0.6, 1], repeat: Infinity, ease: "easeInOut" }
          }
        />
        <motion.path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          transform="translate(1.2 -0.8)"
          className={done ? "text-pui-success/50" : "text-pui-primary/45"}
          initial={false}
          animate={
            determinate || reduced
              ? { pathLength: determinate ? Math.max(progress * 0.97, 0.001) : 1, pathOffset: 0 }
              : { pathLength: [0.001, 1, 1], pathOffset: [0, 0, 1] }
          }
          transition={
            determinate || reduced
              ? { duration: reduced ? 0 : durations.page, ease: easings.out, delay: reduced ? 0 : 0.05 }
              : { duration, times: [0, 0.65, 1], repeat: Infinity, ease: "easeInOut", delay: 0.08 }
          }
        />
      </svg>
      </span>
      {current !== undefined || determinate ? (
        <div className="flex min-h-5 flex-col items-center gap-0.5 text-center">
          <span aria-live="polite" className="relative block min-h-5 text-sm font-medium">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current ?? "progress"}
                className="block"
                initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: durations.slow, ease: easings.out }}
              >
                {current ?? label}
              </motion.span>
            </AnimatePresence>
          </span>
          {determinate || list.length > 1 ? (
            <span className="text-xs text-pui-muted-foreground tabular-nums">
              {determinate ? `${percent}%` : null}
              {determinate && list.length > 1 ? " · " : null}
              {list.length > 1 ? `Step ${index + 1} of ${list.length}` : null}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
