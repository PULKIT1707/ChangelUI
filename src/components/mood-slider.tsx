"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface MoodSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Selected step, 0 to labels.length - 1. */
  value?: number;
  /** Default the middle step. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** One label per step, saddest first. Default Awful, Bad, Okay, Good, Great. */
  labels?: string[];
  /** Question shown above the face. Default "How did it go?". */
  label?: React.ReactNode;
  /** Form field name; the step index is submitted. */
  name?: string;
  disabled?: boolean;
  /** Face size in px. Default 112. */
  faceSize?: number;
}
const DEFAULT_LABELS = ["Awful", "Bad", "Okay", "Good", "Great"];
/** Mood color for t in [0, 1]: danger, then warning, then success. Exported for tests and custom faces. */
export function moodColor(t: number): string {
  const x = Math.min(1, Math.max(0, t));
  if (x <= 0.5) return `color-mix(in oklab, var(--pui-warning) ${Math.round(x * 200)}%, var(--pui-danger))`;
  return `color-mix(in oklab, var(--pui-success) ${Math.round((x - 0.5) * 200)}%, var(--pui-warning))`;
}
/**
 * A satisfaction slider with a face that frowns, shrugs or smiles as you move it, so a CSAT or
 * feedback question feels like a conversation instead of a 1-5 form. It is a native range input
 * underneath (arrow keys, Home/End, form submission), with the mood read out as its value text.
 */
export const MoodSlider = React.forwardRef<HTMLDivElement, MoodSliderProps>(function MoodSlider(
  { value, defaultValue, onValueChange, labels = DEFAULT_LABELS, label = "How did it go?", name, disabled, faceSize = 112, className, ...props },
  ref,
) {
  const steps = labels.length > 1 ? labels : DEFAULT_LABELS;
  const max = steps.length - 1;
  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue: defaultValue ?? Math.floor(max / 2),
    onChange: onValueChange,
    name: "MoodSlider value",
  });
  const v = Math.min(max, Math.max(0, Math.round(current)));
  const t = v / max;
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const color = moodColor(t);
  const smile = (t * 2 - 1) * 16;
  const worry = Math.max(0, 1 - t * 2) * 6;
  const mouth = `M32 ${66 - smile * 0.25} Q50 ${66 + smile} 68 ${66 - smile * 0.25}`;
  const eyeRy = 5 + t * 1.5;
  const morph = reduced ? undefined : "transition-[d,stroke,fill,ry] duration-300 ease-pui-spring";
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-label`}
      data-value={v}
      {...props}
      className={cn(blockReset, "flex w-full max-w-sm flex-col items-center gap-4", disabled && "opacity-60", className)}
    >
      <label id={`${id}-label`} htmlFor={`${id}-input`} className={cn(blockReset, "text-center text-base font-semibold text-pui-foreground")}>
        {label}
      </label>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        width={faceSize}
        height={faceSize}
        initial={false}
        animate={{ rotate: (t - 0.5) * 12 }}
        transition={reduced ? { duration: 0 } : springs.bouncy}
        className="block overflow-visible"
      >
        <circle cx="50" cy="50" r="44" strokeWidth="3" style={{ fill: `color-mix(in oklab, ${color} 22%, var(--pui-surface))`, stroke: color }} className={morph} />
        <path d={`M27 ${33 - worry * 0.2} L41 ${33 - worry}`} strokeWidth="3.5" strokeLinecap="round" fill="none" style={{ stroke: color }} className={morph} />
        <path d={`M59 ${33 - worry} L73 ${33 - worry * 0.2}`} strokeWidth="3.5" strokeLinecap="round" fill="none" style={{ stroke: color }} className={morph} />
        <ellipse cx="36" cy="44" rx="4.2" ry={eyeRy} style={{ fill: color }} className={morph} />
        <ellipse cx="64" cy="44" rx="4.2" ry={eyeRy} style={{ fill: color }} className={morph} />
        <path d={mouth} strokeWidth="4.5" strokeLinecap="round" fill="none" style={{ stroke: color }} className={morph} />
      </motion.svg>
      <p aria-hidden="true" className={cn(blockReset, "relative h-7 min-w-24 overflow-hidden text-center text-lg font-semibold")} style={{ color }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={v}
            className={cn(blockReset, "absolute inset-0")}
            initial={reduced ? false : { y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: -14, opacity: 0 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
          >
            {steps[v]}
          </motion.span>
        </AnimatePresence>
      </p>
      <input
        id={`${id}-input`}
        type="range"
        min={0}
        max={max}
        step={1}
        value={v}
        name={name}
        disabled={disabled}
        aria-valuetext={steps[v]}
        onChange={(e) => setCurrent(Number(e.currentTarget.value))}
        style={{ backgroundImage: "linear-gradient(90deg,var(--pui-danger),var(--pui-warning),var(--pui-success))" }}
        className={cn(
          controlReset,
          focusRing,
          "h-2 w-full cursor-pointer rounded-pui-full disabled:cursor-not-allowed",
          "[&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-pui-surface [&::-webkit-slider-thumb]:bg-pui-foreground [&::-webkit-slider-thumb]:shadow-pui-md",
          "[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-pui-surface [&::-moz-range-thumb]:bg-pui-foreground",
        )}
      />
      <div aria-hidden="true" className={cn(blockReset, "flex w-full justify-between text-xs text-pui-muted-foreground")}>
        {steps.map((s, i) => (
          <span key={s} className={cn(blockReset, "transition-colors", i === v && "font-semibold text-pui-foreground")}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
});
