"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { easings, springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ElasticSliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "children"> {
  value?: number;
  /** Default `min`. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Called once when a drag ends or a key changes the value. */
  onValueCommit?: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** Shown before the track; it is pulled outward when you drag past the minimum. */
  startIcon?: React.ReactNode;
  /** Shown after the track; it is pulled outward when you drag past the maximum. */
  endIcon?: React.ReactNode;
  /** Accessible name of the slider. Default "Value". */
  label?: string;
  /** Text for the readout and aria-valuetext. Default the number. */
  formatValue?: (value: number) => string;
  /** Show the formatted value after the track. Default true. */
  showValue?: boolean;
  /** Largest rubber-band stretch past either end, in px. Default 24. */
  stretch?: number;
  disabled?: boolean;
}
function decimalsOf(step: number): number {
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
}
/** Diminishing return: the further you pull past an end, the less the track gives. */
function rubberBand(distance: number, limit: number): number {
  if (limit <= 0) return 0;
  return limit * (1 - Math.exp(-distance / (limit * 2.5)));
}
/**
 * Slider that stretches like rubber when dragged past min or max and springs back on release, so
 * the limit is felt rather than guessed. Keys past an end give a small bump.
 */
export const ElasticSlider = React.forwardRef<HTMLDivElement, ElasticSliderProps>(function ElasticSlider(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    startIcon,
    endIcon,
    label = "Value",
    formatValue,
    showValue = true,
    stretch: stretchLimit = 24,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
    name: "ElasticSlider",
  });
  const [dragging, setDragging] = React.useState(false);
  const draggingRef = React.useRef(false);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const rectRef = React.useRef<DOMRect | null>(null);
  const latestRef = React.useRef(value);
  const stretch = useMotionValue(0);
  const widthRef = React.useRef(240);
  const scaleX = useTransform(stretch, (s) => 1 + Math.abs(s) / widthRef.current);
  const scaleY = useTransform(stretch, (s) => 1 - Math.min(0.45, (Math.abs(s) / stretchLimitSafe(stretchLimit)) * 0.35));
  const origin = useTransform(stretch, (s) => (s < 0 ? "right center" : "left center"));
  const startX = useTransform(stretch, (s) => (s < 0 ? s * 0.6 : 0));
  const endX = useTransform(stretch, (s) => (s > 0 ? s * 0.6 : 0));
  const startScale = useTransform(stretch, (s) => (s < 0 ? 1 + Math.abs(s) / 60 : 1));
  const endScale = useTransform(stretch, (s) => (s > 0 ? 1 + s / 60 : 1));
  const span = max - min;
  const clamped = Math.min(max, Math.max(min, value));
  const percent = span > 0 ? ((clamped - min) / span) * 100 : 0;
  const text = formatValue ? formatValue(clamped) : String(clamped);
  const decimals = decimalsOf(step);
  const snap = (raw: number) => {
    const stepped = Math.round((raw - min) / step) * step + min;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(decimals));
  };
  const commit = (next: number) => {
    latestRef.current = next;
    setValue(next);
  };
  const updateFromPointer = (clientX: number) => {
    const rect = rectRef.current;
    if (!rect || rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    if (ratio < 0) {
      if (!reduced) stretch.set(-rubberBand(rect.left - clientX, stretchLimit));
      commit(min);
    } else if (ratio > 1) {
      if (!reduced) stretch.set(rubberBand(clientX - rect.right, stretchLimit));
      commit(max);
    } else {
      stretch.set(0);
      commit(snap(min + ratio * span));
    }
  };
  const release = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    rectRef.current = null;
    if (reduced) stretch.set(0);
    else animate(stretch, 0, springs.wobbly);
    onValueCommit?.(latestRef.current);
  };
  const bump = (direction: -1 | 1) => {
    if (reduced || stretchLimit <= 0) return;
    const peak = direction * Math.min(10, stretchLimit);
    animate(stretch, [stretch.get(), peak, 0], { duration: 0.42, ease: easings.out });
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const big = Math.max(step, step * Math.ceil(span / step / 10));
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = clamped + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = clamped - step;
        break;
      case "PageUp":
        next = clamped + big;
        break;
      case "PageDown":
        next = clamped - big;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = snap(next);
    if (target === clamped) {
      if (next > max) bump(1);
      else if (next < min) bump(-1);
      return;
    }
    commit(target);
    onValueCommit?.(target);
  };
  return (
    <div
      ref={ref}
      data-disabled={disabled || undefined}
      {...props}
      className={cn(blockReset, "flex w-full items-center gap-3 text-pui-muted-foreground", disabled && "opacity-50", className)}
    >
      {startIcon ? (
        <motion.span aria-hidden="true" style={{ x: startX, scale: startScale }} className="flex shrink-0 items-center [&_svg]:size-4">
          {startIcon}
        </motion.span>
      ) : null}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={text}
        aria-disabled={disabled || undefined}
        aria-orientation="horizontal"
        data-dragging={dragging || undefined}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return;
          const track = trackRef.current;
          if (!track) return;
          event.preventDefault();
          track.focus();
          track.setPointerCapture?.(event.pointerId);
          const rect = track.getBoundingClientRect();
          rectRef.current = rect;
          widthRef.current = Math.max(1, rect.width);
          draggingRef.current = true;
          setDragging(true);
          updateFromPointer(event.clientX);
        }}
        onPointerMove={(event) => {
          if (draggingRef.current) updateFromPointer(event.clientX);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        className={cn(
          blockReset,
          focusRing,
          "group relative flex h-7 min-w-24 flex-1 touch-none select-none items-center rounded-pui-full",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <motion.div
          style={{ scaleX, scaleY, transformOrigin: origin }}
          className={cn(
            blockReset,
            "relative h-2 w-full overflow-hidden rounded-pui-full bg-pui-muted transition-[height] duration-200",
            "group-hover:h-3 group-focus-visible:h-3 group-data-[dragging=true]:h-3",
          )}
        >
          <div
            className={cn(blockReset, "absolute inset-y-0 left-0 rounded-pui-full bg-pui-primary")}
            style={{ width: `${percent}%` }}
          />
        </motion.div>
      </div>
      {endIcon ? (
        <motion.span aria-hidden="true" style={{ x: endX, scale: endScale }} className="flex shrink-0 items-center [&_svg]:size-4">
          {endIcon}
        </motion.span>
      ) : null}
      {showValue ? (
        <span aria-hidden="true" className={cn(blockReset, "min-w-10 shrink-0 text-right text-sm font-medium tabular-nums text-pui-foreground")}>
          {text}
        </span>
      ) : null}
    </div>
  );
});
function stretchLimitSafe(limit: number): number {
  return limit > 0 ? limit : 1;
}
