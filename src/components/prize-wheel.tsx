"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset, controlReset, disabledStyles, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PrizeWheelSegment {
  label: string;
  /** Relative odds. The slice is drawn at the same share of the wheel, so what you see is what you get. Default 1. */
  weight?: number;
  /** Slice color. Defaults to a rotating palette. */
  tone?: Exclude<Tone, "neutral">;
}

export interface PrizeWheelProps extends MotionSafeHTMLProps<HTMLDivElement> {
  segments: PrizeWheelSegment[];
  /**
   * Index the next spin lands on, for outcomes decided on the server. Leave it undefined to pick
   * by weight in the browser.
   */
  result?: number;
  /** Called when a spin settles. */
  onResult?: (index: number, segment: PrizeWheelSegment) => void;
  /** Called when a spin starts. */
  onSpinStart?: () => void;
  /** Spin button text. Default "Spin". */
  spinLabel?: string;
  /** Announcement once settled. Default `You won: <label>`. */
  formatResult?: (segment: PrizeWheelSegment) => string;
  /** Seconds a spin takes. Default 4.5. */
  duration?: number;
  /** Full turns before settling. Default 5. */
  turns?: number;
  /** Wheel diameter in px. Default 280. */
  size?: number;
  /** Disable the spin button (for example after the one allowed spin). */
  disabled?: boolean;
}

const PALETTE: Exclude<Tone, "neutral">[] = ["primary", "info", "success", "warning", "danger"];
const FILL: Record<Exclude<Tone, "neutral">, string> = {
  primary: "fill-pui-primary",
  info: "fill-pui-info",
  success: "fill-pui-success",
  warning: "fill-pui-warning",
  danger: "fill-pui-danger",
};
const TEXT: Record<Exclude<Tone, "neutral">, string> = {
  primary: "fill-pui-primary-foreground",
  info: "fill-pui-info-foreground",
  success: "fill-pui-success-foreground",
  warning: "fill-pui-warning-foreground",
  danger: "fill-pui-danger-foreground",
};

const C = 100;
const R = 96;

function point(deg: number, r: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)];
}

function slicePath(start: number, end: number): string {
  if (end - start >= 359.999) return `M ${C} ${C - R} A ${R} ${R} 0 1 1 ${C - 0.01} ${C - R} Z`;
  const [x1, y1] = point(start, R);
  const [x2, y2] = point(end, R);
  const large = end - start > 180 ? 1 : 0;
  return `M ${C} ${C} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function pickWeighted(weights: number[]): number {
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i] ?? 0;
    if (roll < 0) return i;
  }
  return weights.length - 1;
}

/**
 * A spin-to-win wheel for promos, onboarding rewards and giveaways. Slices are sized by their odds,
 * the outcome can come from the server, the result is announced in a live region, and under reduced
 * motion it settles at once.
 */
export const PrizeWheel = React.forwardRef<HTMLDivElement, PrizeWheelProps>(function PrizeWheel(
  {
    segments,
    result,
    onResult,
    onSpinStart,
    spinLabel = "Spin",
    formatResult = (s) => `You won: ${s.label}`,
    duration = 4.5,
    turns = 5,
    size = 280,
    disabled = false,
    className,
    style,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [rotation, setRotation] = React.useState(0);
  const [phase, setPhase] = React.useState<"idle" | "spinning" | "done">("idle");
  const [winner, setWinner] = React.useState<number | null>(null);
  const pending = React.useRef<number | null>(null);

  const weights = segments.map((s) => Math.max(0, s.weight ?? 1));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const arcs = segments.map((s, i) => {
    const start = (acc / total) * 360;
    acc += weights[i] ?? 0;
    return { start, end: (acc / total) * 360, tone: s.tone ?? PALETTE[i % PALETTE.length] ?? "primary" };
  });

  const settle = (index: number) => {
    pending.current = null;
    setWinner(index);
    setPhase("done");
    const seg = segments[index];
    if (seg) onResult?.(index, seg);
  };

  const spin = () => {
    if (phase === "spinning" || segments.length === 0) return;
    const index = result !== undefined && segments[result] ? result : pickWeighted(weights);
    const arc = arcs[index];
    if (!arc) return;
    const at = arc.start + (arc.end - arc.start) * (0.25 + Math.random() * 0.5);
    const current = ((rotation % 360) + 360) % 360;
    const delta = (((360 - at - current) % 360) + 360) % 360;
    const next = rotation + (reduced ? 0 : turns * 360) + delta;
    setWinner(null);
    onSpinStart?.();
    setRotation(next);
    if (reduced) {
      settle(index);
      return;
    }
    pending.current = index;
    setPhase("spinning");
  };

  const status =
    phase === "spinning" ? "Spinning…" : phase === "done" && winner !== null && segments[winner] ? formatResult(segments[winner]) : "";

  return (
    <div
      ref={ref}
      data-state={phase}
      {...props}
      style={{ width: size, ...style }}
      className={cn(blockReset, "relative inline-flex max-w-full flex-col items-center gap-3", className)}
    >
      <div className={cn(blockReset, "relative aspect-square w-full")}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 20"
          className={cn(blockReset, "absolute top-0 left-1/2 z-10 h-[9%] -translate-x-1/2 -translate-y-1/3 drop-shadow")}
        >
          <path d="M2 2 H22 L12 18 Z" className="fill-pui-foreground stroke-pui-background" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <motion.svg
          role="img"
          aria-label={`Prize wheel with ${segments.length} prizes: ${segments.map((s) => s.label).join(", ")}`}
          viewBox="0 0 200 200"
          className={cn(blockReset, "size-full rounded-pui-full shadow-pui-lg")}
          initial={false}
          animate={{ rotate: rotation }}
          transition={reduced ? { duration: 0 } : { duration, ease: [0.12, 0.75, 0.15, 1] }}
          onAnimationComplete={() => {
            if (pending.current !== null) settle(pending.current);
          }}
        >
          <circle cx={C} cy={C} r={C} className="fill-pui-foreground" />
          {arcs.map((arc, i) => {
            const mid = (arc.start + arc.end) / 2;
            const [tx, ty] = point(mid, R * 0.62);
            const dim = phase === "done" && winner !== null && winner !== i;
            const label = segments[i]?.label ?? "";
            return (
              <g key={i} data-slice={i} className={cn("transition-opacity duration-(--pui-duration-slow)", dim && "opacity-45")}>
                <path d={slicePath(arc.start, arc.end)} className={cn(FILL[arc.tone], "stroke-pui-background")} strokeWidth="1.5" />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${mid > 180 ? mid + 90 : mid - 90} ${tx} ${ty})`}
                  className={cn(TEXT[arc.tone], "text-[10px] font-semibold")}
                >
                  {label.length > 14 ? `${label.slice(0, 13)}…` : label}
                </text>
              </g>
            );
          })}
          {arcs.map((arc, i) => {
            const [x, y] = point(arc.start, R - 3);
            return <circle key={i} cx={x} cy={y} r="2" className="fill-pui-background" />;
          })}
        </motion.svg>
        <button
          type="button"
          onClick={spin}
          disabled={disabled || phase === "spinning" || segments.length === 0}
          className={cn(
            controlReset,
            focusRing,
            disabledStyles,
            "absolute top-1/2 left-1/2 flex size-[26%] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-pui-full border-4 border-pui-background bg-pui-surface text-sm font-bold tracking-wide text-pui-foreground uppercase shadow-pui-lg",
            "transition-transform duration-(--pui-duration-fast) hover:scale-105 active:scale-95 motion-reduce:transition-none",
          )}
        >
          {spinLabel}
        </button>
      </div>
      <p role="status" className={cn(blockReset, "min-h-5 text-center text-sm font-medium text-pui-foreground")}>
        {status}
      </p>
    </div>
  );
});
