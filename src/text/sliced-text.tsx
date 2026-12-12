"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings, springs } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface SlicedTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Where the cut runs, as a percentage of the line height (20..80). Default 52. */
  split?: number;
  /** How far the halves slide apart on hover or focus, in px. Default 14. */
  shift?: number;
  /** Tilt of the cut in degrees (-12..12). Default 0. */
  angle?: number;
  /** Color of the thin line shown in the cut. Default "var(--pui-primary)". */
  lineColor?: string;
  /** Keep the halves apart instead of waiting for hover. Default false. */
  open?: boolean;
  /** Halves slide in from opposite sides and join on entrance. Default true. */
  entrance?: boolean;
  /** Seconds for the entrance. Default 0.7. */
  duration?: number;
}
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/**
 * Display type cut along a line: the two halves slide in from opposite sides and lock together,
 * then shear apart on hover or focus with an accent line in the gap. The real text sits
 * underneath (selectable and read once); the halves are aria-hidden copies.
 */
export const SlicedText = React.forwardRef<HTMLElement, SlicedTextProps>(function SlicedText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.7,
    split = 52,
    shift = 14,
    angle = 0,
    lineColor = "var(--pui-primary)",
    open = false,
    entrance = true,
    children,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const [hover, setHover] = React.useState(false);
  const MotionTag = motionTagMap[as];
  const cut = clamp(split, 20, 80);
  const tilt = clamp(angle, -12, 12);
  // A tilted cut: the line drops by `drop` percentage points across the width.
  const drop = Math.tan((tilt * Math.PI) / 180) * 100;
  const a = (cut - drop / 2).toFixed(2);
  const b = (cut + drop / 2).toFixed(2);
  const topClip = `polygon(0 0, 100% 0, 100% ${b}%, 0 ${a}%)`;
  const bottomClip = `polygon(0 ${a}%, 100% ${b}%, 100% 100%, 0 100%)`;
  const shown = active || reduced || !entrance;
  const apart = (open || hover) && shown;
  const d = reduced ? 0 : apart ? Math.max(0, shift) : 0;
  const enter = !reduced && entrance;
  const halfTransition = (side: number) =>
    reduced ? { duration: 0 } : hover || open ? springs.snappy : { duration, delay: delay + side * 0.04, ease: easings.outExpo };
  const half = (clip: string, dir: 1 | -1) => (
    <motion.span
      aria-hidden="true"
      className={cn(blockReset, "pointer-events-none absolute inset-0 select-none")}
      style={{ clipPath: clip, WebkitClipPath: clip }}
      initial={enter ? { x: `${dir * -60}%`, opacity: 0 } : false}
      animate={shown ? { x: dir * d, opacity: 1 } : { x: `${dir * -60}%`, opacity: 0 }}
      transition={halfTransition(dir === 1 ? 0 : 1)}
    >
      {children}
    </motion.span>
  );
  return (
    <MotionTag
      ref={mergedRef}
      data-state={apart ? "apart" : "joined"}
      {...props}
      onPointerEnter={(e: React.PointerEvent<HTMLElement>) => {
        onPointerEnter?.(e);
        setHover(true);
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
        onPointerLeave?.(e);
        setHover(false);
      }}
      onFocus={(e: React.FocusEvent<HTMLElement>) => {
        onFocus?.(e);
        setHover(true);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        onBlur?.(e);
        setHover(false);
      }}
      style={style}
      className={cn(blockReset, "relative inline-block whitespace-nowrap", className)}
    >
      <span className={cn(blockReset, "text-transparent [-webkit-text-fill-color:transparent]")}>{children}</span>
      {half(topClip, 1)}
      {half(bottomClip, -1)}
      <motion.span
        aria-hidden="true"
        className={cn(blockReset, "pointer-events-none absolute -inset-x-[4%] block h-[2px] origin-center rounded-pui-full")}
        style={{ top: `calc(${cut}% - 1px)`, background: lineColor, rotate: tilt }}
        initial={false}
        animate={{ scaleX: apart && !reduced ? 1 : 0, opacity: apart && !reduced ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : springs.snappy}
      />
    </MotionTag>
  );
});
