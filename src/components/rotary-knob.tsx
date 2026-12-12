"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface RotaryKnobProps
  extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "onChange" | "defaultValue" | "children"> {
  /** Visible label under the dial; also names the slider. */
  label: React.ReactNode;
  value?: number;
  defaultValue?: number;
  /** Called on every change, including each drag step. */
  onValueChange?: (value: number) => void;
  /** Called once when a drag ends, a key step lands or the knob is reset. */
  onValueCommit?: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** PageUp and PageDown step. Default a tenth of the range, snapped to `step`. */
  largeStep?: number;
  /** Double-click or Delete returns here. Default `defaultValue`, else the middle (bipolar) or `min`. */
  resetValue?: number;
  /** Fill from the middle, for pan, balance or exposure. Also adds a soft detent at the center. */
  bipolar?: boolean;
  /** Degrees between min and max. Default 270. */
  sweep?: number;
  /** Tick marks around the dial (0 for none). Default 11, or 21 on lg. */
  ticks?: number;
  /** Display and aria-valuetext. Default the number plus `unit`. */
  format?: (value: number) => string;
  /** Suffix for the default format, e.g. "%", " dB", "°". */
  unit?: string;
  /** Show min and max under the dial. Default false. */
  showRange?: boolean;
  /** Dial size: 56, 80 or 128 px. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Arc color. Default "primary". */
  tone?: Tone;
  /** Pointer pixels for the full range. Default 220. Shift is 10x finer. */
  sensitivity?: number;
  disabled?: boolean;
  /** Renders a hidden input so the value posts with a form. */
  name?: string;
}

const DIAL = { sm: 56, md: 80, lg: 128 } as const;
const STROKE = { sm: 5, md: 6, lg: 7 } as const;
const DRAG_SLOP = 2;

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function decimalsOf(n: number): number {
  const text = String(n);
  const exp = /e-(\d+)$/.exec(text);
  if (exp) return Number(exp[1]);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}

function snapTo(n: number, step: number, min: number): number {
  if (step <= 0) return n;
  const snapped = Math.round((n - min) / step) * step + min;
  const f = 10 ** Math.min(10, decimalsOf(step));
  return Math.round(snapped * f) / f;
}

/** Point on a circle, with 0° at 12 o'clock and angles growing clockwise. */
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

/** Clockwise arc between two angles; a zero-length arc is a bare move (draws nothing, never "undefined"). */
function arc(cx: number, cy: number, r: number, from: number, to: number): string {
  const a = Math.min(from, to);
  const b = Math.max(from, to);
  const [x0, y0] = polar(cx, cy, r, a);
  if (b - a < 0.01) return `M ${x0.toFixed(3)} ${y0.toFixed(3)}`;
  const [x1, y1] = polar(cx, cy, r, b);
  const large = b - a > 180 ? 1 : 0;
  return `M ${x0.toFixed(3)} ${y0.toFixed(3)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(3)} ${y1.toFixed(3)}`;
}

/**
 * A rotary knob for compact, continuous settings: audio and creative tools, thermostats, photo
 * adjustments. Drag up or right to turn it (Shift for fine control), scroll while it is focused,
 * or use the arrow, Page, Home and End keys; double-click or Delete resets it. A bipolar knob fills
 * from the middle and has a soft center detent. It is a role="slider" with a formatted value text,
 * and the dial eases to new values with a spring that stays out of the way while you drag.
 */
export const RotaryKnob = React.forwardRef<HTMLDivElement, RotaryKnobProps>(function RotaryKnob(
  {
    label,
    value: valueProp,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    largeStep,
    resetValue,
    bipolar = false,
    sweep = 270,
    ticks,
    format,
    unit = "",
    showRange = false,
    size = "md",
    tone = "primary",
    sensitivity = 220,
    disabled = false,
    name,
    className,
    id: idProp,
    ...rest
  },
  ref,
) {
  const autoId = React.useId();
  const id = idProp ?? autoId;
  const labelId = `${id}-label`;
  const reduced = usePrefersReducedMotion();
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const span = hi - lo || 1;
  const center = (lo + hi) / 2;
  const home = resetValue ?? defaultValue ?? (bipolar ? center : lo);
  const [rawValue, setValue] = useControllableState<number>({
    value: valueProp,
    defaultValue: defaultValue ?? (bipolar ? center : lo),
    onChange: onValueChange,
    name: "value",
  });
  const value = clamp(rawValue, lo, hi);
  const big = largeStep ?? Math.max(step, snapTo(span / 10, step, 0));
  const show = (v: number) => (format ? format(v) : `${v.toFixed(decimalsOf(step))}${unit}`);
  const [dragging, setDragging] = React.useState(false);
  const dialRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ pointerId: number; x: number; y: number; moved: number; exact: number } | null>(null);
  const latest = useLatestRef({ value, lo, hi, step, span, center, bipolar, sensitivity, onValueCommit, disabled, home, setValue });

  // The dial position (0..1) eases to the value; while dragging it follows the pointer exactly.
  const ratio = (value - lo) / span;
  const pos = useMotionValue(ratio);
  React.useEffect(() => {
    if (dragging || reduced) {
      pos.set(ratio);
      return;
    }
    const controls = animate(pos, ratio, springs.snappy);
    return () => controls.stop();
  }, [pos, ratio, dragging, reduced]);

  const px = DIAL[size];
  const stroke = STROKE[size];
  const c = px / 2;
  const r = c - stroke / 2 - 1;
  const start = -sweep / 2;
  const angleOf = (t: number) => start + clamp(t, 0, 1) * sweep;
  const originT = bipolar ? 0.5 : 0;
  const fillPath = useTransform(pos, (t) => arc(c, c, r, angleOf(originT), angleOf(t)));
  const rotate = useTransform(pos, (t) => angleOf(t));
  const trackPath = arc(c, c, r, angleOf(0), angleOf(1));
  const tickCount = ticks ?? (size === "lg" ? 21 : 11);
  const tickR0 = r + stroke / 2 + 3;
  const tickR1 = tickR0 + (size === "sm" ? 3 : 4);
  const pad = tickCount > 1 ? tickR1 - c + 1 : 0;
  const box = px + pad * 2;

  /** Applies a requested value (clamped, snapped) and returns it. */
  const apply = (requested: number, exact = false): number => {
    const { lo: l, hi: h, step: s } = latest.current;
    const next = clamp(exact ? requested : snapTo(requested, s, l), l, h);
    latest.current.value = next;
    setValue(next);
    return next;
  };
  const commit = (next: number) => latest.current.onValueCommit?.(next);
  const reset = () => {
    if (disabled) return;
    commit(apply(latest.current.home));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    dialRef.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: 0, exact: latest.current.value };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== event.pointerId) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    d.x = event.clientX;
    d.y = event.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.moved < DRAG_SLOP) return;
    if (!dragging) setDragging(true);
    const { span: sp, sensitivity: sens, bipolar: bi, center: mid, lo: l, hi: h } = latest.current;
    const fine = event.shiftKey ? 0.1 : 1;
    // Up and right both turn the knob clockwise.
    d.exact = clamp(d.exact + ((dx - dy) / sens) * sp * fine, l, h);
    let target = d.exact;
    // Soft detent: the middle of a bipolar knob holds for a little travel (not with Shift).
    if (bi && !event.shiftKey && Math.abs(target - mid) < sp * 0.025) target = mid;
    apply(target);
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (d.moved >= DRAG_SLOP) commit(latest.current.value);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const v = latest.current.value;
    const fine = event.shiftKey ? 10 : 1;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        next = v + step * fine;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        next = v - step * fine;
        break;
      case "PageUp":
        next = v + big;
        break;
      case "PageDown":
        next = v - big;
        break;
      case "Home":
        next = lo;
        break;
      case "End":
        next = hi;
        break;
      case "Delete":
      case "Backspace":
        next = latest.current.home;
        break;
      default:
        return;
    }
    event.preventDefault();
    commit(apply(next));
  };

  // Wheel turns the knob only while it has focus, so scrolling the page past it never changes it.
  React.useEffect(() => {
    const el = dialRef.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (event: WheelEvent) => {
      const state = latest.current;
      if (state.disabled || document.activeElement !== el) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? -event.deltaY : event.deltaX;
      if (delta === 0) return;
      const next = clamp(snapTo(state.value + Math.sign(delta) * state.step * (event.shiftKey ? 10 : 1), state.step, state.lo), state.lo, state.hi);
      state.value = next;
      state.setValue(next);
      clearTimeout(timer);
      timer = setTimeout(() => latest.current.onValueCommit?.(latest.current.value), 250);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", onWheel);
    };
  }, [latest]);

  const tickEls: React.ReactElement[] = [];
  if (tickCount > 1) {
    for (let i = 0; i < tickCount; i++) {
      const t = i / (tickCount - 1);
      const a = angleOf(t);
      const [x0, y0] = polar(c + pad, c + pad, tickR0, a);
      const [x1, y1] = polar(c + pad, c + pad, i === 0 || i === tickCount - 1 || (bipolar && t === 0.5) ? tickR1 + 1.5 : tickR1, a);
      const lit = bipolar ? (ratio >= 0.5 ? t >= 0.5 && t <= ratio + 1e-9 : t <= 0.5 && t >= ratio - 1e-9) : t <= ratio + 1e-9;
      tickEls.push(
        <line
          key={i}
          x1={x0.toFixed(2)}
          y1={y0.toFixed(2)}
          x2={x1.toFixed(2)}
          y2={y1.toFixed(2)}
          strokeWidth={size === "sm" ? 1.25 : 1.5}
          strokeLinecap="round"
          className={cn("transition-[stroke] duration-(--pui-duration-fast)", lit ? "stroke-(--pui-tone)" : "stroke-pui-foreground/22")}
        />,
      );
    }
  }

  const capInset = stroke + (size === "sm" ? 4 : size === "md" ? 6 : 10);
  const valueText = show(value);

  return (
    <div
      ref={ref}
      data-size={size}
      data-tone={tone}
      data-state={dragging ? "dragging" : "idle"}
      data-disabled={disabled ? "" : undefined}
      {...rest}
      className={cn(
        blockReset,
        "inline-flex flex-col items-center gap-1.5 text-center select-none",
        disabled && "opacity-50",
        toneClasses[tone],
        className,
      )}
    >
      <div
        ref={dialRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={labelId}
        aria-valuemin={lo}
        aria-valuemax={hi}
        aria-valuenow={value}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onKeyDown}
        onDoubleClick={reset}
        className={cn(
          blockReset,
          focusRing,
          "group/knob relative shrink-0 touch-none rounded-full",
          disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ width: box, height: box }}
      >
        <svg aria-hidden="true" width={box} height={box} viewBox={`0 0 ${box} ${box}`} className={cn(blockReset, "absolute inset-0 overflow-visible")}>
          {tickEls}
          <g transform={`translate(${pad} ${pad})`}>
            <path d={trackPath} fill="none" strokeWidth={stroke} strokeLinecap="round" className="stroke-pui-foreground/10" />
            <motion.path
              d={fillPath}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              className="stroke-(--pui-tone)"
              style={{ filter: "drop-shadow(0 0 4px color-mix(in oklab, var(--pui-tone) 45%, transparent))" }}
            />
          </g>
        </svg>
        <motion.span
          aria-hidden="true"
          data-pui-knob-cap=""
          className={cn(
            blockReset,
            "absolute rounded-full border border-pui-border bg-pui-surface",
            "bg-[radial-gradient(circle_at_35%_28%,var(--pui-surface)_0%,color-mix(in_oklab,var(--pui-muted)_85%,var(--pui-foreground)_6%)_100%)]",
            "shadow-[inset_0_1px_0_var(--pui-solid-highlight),0_1px_2px_color-mix(in_oklab,var(--pui-foreground)_18%,transparent),0_6px_14px_-4px_color-mix(in_oklab,var(--pui-foreground)_22%,transparent)]",
            "transition-[box-shadow,scale] duration-(--pui-duration-fast)",
            dragging && "scale-[0.97]",
          )}
          style={{ inset: pad + capInset, rotate }}
        >
          <span
            className={cn(
              blockReset,
              "absolute left-1/2 -translate-x-1/2 rounded-full bg-(--pui-tone)",
              size === "sm" ? "top-1 h-2 w-[3px]" : size === "md" ? "top-1.5 h-2.5 w-[3px]" : "top-2 size-2",
            )}
          />
        </motion.span>
        {size === "lg" ? (
          <span
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 grid place-items-center text-lg font-semibold tracking-tight text-pui-foreground tabular-nums")}
          >
            {valueText}
          </span>
        ) : null}
      </div>
      {size === "lg" ? null : (
        <span aria-hidden="true" className={cn(blockReset, "text-sm leading-5 font-semibold text-pui-foreground tabular-nums")}>
          {valueText}
        </span>
      )}
      <span id={labelId} className={cn(blockReset, "text-xs leading-4 font-medium text-pui-muted-foreground")}>
        {label}
      </span>
      {showRange ? (
        <span aria-hidden="true" className={cn(blockReset, "flex w-full justify-between gap-2 px-1 text-[11px] text-pui-muted-foreground/80 tabular-nums")}>
          <span className={cn(blockReset)}>{show(lo)}</span>
          <span className={cn(blockReset)}>{show(hi)}</span>
        </span>
      ) : null}
      {name ? <input type="hidden" name={name} value={value} className={cn(controlReset)} /> : null}
    </div>
  );
});
