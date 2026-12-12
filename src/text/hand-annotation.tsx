"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type HandAnnotationType = "underline" | "circle" | "box" | "highlight" | "strike" | "cross" | "bracket";
export interface HandAnnotationProps extends TextBaseProps {
  children: React.ReactNode;
  /** The mark to draw. Default "underline". */
  type?: HandAnnotationType;
  /** Stroke or fill color, any CSS color. Default the primary token (the warning token for "highlight"). */
  color?: string;
  /** Stroke width in px. Default 2. */
  strokeWidth?: number;
  /** Space between the text and the mark in px. Default 4. */
  padding?: number;
  /** Strokes per mark; 2 looks more hand-drawn. Default 2. */
  passes?: number;
  /** Seed for the wobble, so the same mark looks the same on every render. Default 1. */
  seed?: number;
  /** Seconds to draw the mark. Default 0.7. */
  duration?: number;
  /** Show the mark. Set false to hide it (it draws again when set back to true). Default true. */
  show?: boolean;
}
type Rand = () => number;
const j = (r: Rand, amount: number) => (r() - 0.5) * 2 * amount;
const f = (n: number) => n.toFixed(1);
/** Wobbly paths in a 0..100 box (the svg stretches to the text, strokes stay their px width). */
export function annotationPaths(type: HandAnnotationType, passes: number, seed: number): string[] {
  const r = mulberry32(seed);
  const out: string[] = [];
  const n = Math.max(1, Math.min(3, Math.round(passes)));
  for (let p = 0; p < n; p++) {
    switch (type) {
      case "underline":
        out.push(`M${f(1 + j(r, 1))} ${f(92 + j(r, 3))} Q${f(50 + j(r, 8))} ${f(86 + j(r, 6))} ${f(99 + j(r, 1))} ${f(93 + j(r, 3))}`);
        break;
      case "strike":
        out.push(`M${f(0 + j(r, 1))} ${f(54 + j(r, 4))} Q${f(50 + j(r, 6))} ${f(48 + j(r, 5))} ${f(100 + j(r, 1))} ${f(52 + j(r, 4))}`);
        break;
      case "cross":
        out.push(`M${f(2 + j(r, 2))} ${f(8 + j(r, 4))} L${f(98 + j(r, 2))} ${f(92 + j(r, 4))}`);
        out.push(`M${f(98 + j(r, 2))} ${f(8 + j(r, 4))} L${f(2 + j(r, 2))} ${f(92 + j(r, 4))}`);
        break;
      case "box":
        out.push(
          `M${f(1 + j(r, 1))} ${f(3 + j(r, 3))} L${f(99 + j(r, 1))} ${f(1 + j(r, 3))} L${f(98 + j(r, 1))} ${f(98 + j(r, 2))} L${f(2 + j(r, 1))} ${f(97 + j(r, 2))} Z`,
        );
        break;
      case "bracket":
        out.push(`M${f(8 + j(r, 1))} ${f(2 + j(r, 2))} L${f(1 + j(r, 1))} ${f(3 + j(r, 2))} L${f(1 + j(r, 1))} ${f(97 + j(r, 2))} L${f(8 + j(r, 1))} ${f(98 + j(r, 2))}`);
        out.push(`M${f(92 + j(r, 1))} ${f(2 + j(r, 2))} L${f(99 + j(r, 1))} ${f(3 + j(r, 2))} L${f(99 + j(r, 1))} ${f(97 + j(r, 2))} L${f(92 + j(r, 1))} ${f(98 + j(r, 2))}`);
        break;
      case "circle": {
        const s = 20 + j(r, 6);
        // Four cubic arcs round an ellipse, ending past the start like a quick pen loop.
        out.push(
          `M${f(s)} ${f(6 + j(r, 3))} C${f(70 + j(r, 6))} ${f(-6 + j(r, 3))} ${f(104 + j(r, 3))} ${f(22 + j(r, 6))} ${f(99 + j(r, 2))} ${f(55 + j(r, 6))}` +
            ` C${f(95 + j(r, 3))} ${f(92 + j(r, 4))} ${f(40 + j(r, 6))} ${f(104 + j(r, 3))} ${f(10 + j(r, 3))} ${f(84 + j(r, 6))}` +
            ` C${f(-6 + j(r, 3))} ${f(68 + j(r, 6))} ${f(-2 + j(r, 3))} ${f(20 + j(r, 6))} ${f(s + 18 + j(r, 6))} ${f(3 + j(r, 3))}`,
        );
        break;
      }
      case "highlight":
        out.push(
          `M${f(0 + j(r, 1))} ${f(18 + j(r, 4))} L${f(100 + j(r, 1))} ${f(14 + j(r, 4))} L${f(100 + j(r, 1))} ${f(84 + j(r, 4))} L${f(0 + j(r, 1))} ${f(88 + j(r, 4))} Z`,
        );
        return out;
    }
  }
  return out;
}
/**
 * Hand-drawn note on inline text: an underline, circle, box, highlight, strike, cross or brackets
 * that draws itself when it scrolls into view. The text stays real, selectable text; the mark is
 * a decorative svg sized to the text, so it wraps nothing and needs no measuring.
 */
export const HandAnnotation = React.forwardRef<HTMLElement, HandAnnotationProps>(function HandAnnotation(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.7,
    type = "underline",
    color,
    strokeWidth = 2,
    padding = 4,
    passes = 2,
    seed = 1,
    show = true,
    children,
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const MotionTag = motionTagMap[as];
  const on = show && (active || reduced);
  const paths = React.useMemo(() => annotationPaths(type, passes, seed), [type, passes, seed]);
  const fill = type === "highlight";
  const tone = color ?? (fill ? "var(--pui-warning)" : "var(--pui-primary)");
  const pad = Math.max(0, Number.isFinite(padding) ? padding : 4);
  const inset = type === "underline" || type === "strike" ? { left: -pad / 2, right: -pad / 2, top: 0, bottom: -pad } : { left: -pad, right: -pad, top: -pad / 2, bottom: -pad / 2 };
  return (
    <MotionTag
      ref={mergedRef}
      data-state={on ? "shown" : "hidden"}
      data-type={type}
      {...props}
      className={cn(blockReset, "relative isolate inline-block", className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(blockReset, "pointer-events-none absolute block overflow-visible", fill ? "-z-10" : "z-10")}
        style={{ left: inset.left, top: inset.top, width: `calc(100% + ${(inset.left + inset.right) * -1}px)`, height: `calc(100% + ${(inset.top + inset.bottom) * -1}px)` }}
      >
        {paths.map((d, i) =>
          fill ? (
            <motion.path
              key={i}
              d={d}
              fill={tone}
              fillOpacity={0.35}
              style={{ originX: 0, originY: 0.5 }}
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: on ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : { duration, delay: on ? delay : 0, ease: easings.out }}
            />
          ) : (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke={tone}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={on ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { pathLength: { duration: duration / paths.length + 0.15, delay: delay + (i * duration) / paths.length, ease: easings.out }, opacity: { duration: 0.01, delay: on ? delay + (i * duration) / paths.length : 0 } }
              }
            />
          ),
        )}
      </svg>
      {children}
    </MotionTag>
  );
});
