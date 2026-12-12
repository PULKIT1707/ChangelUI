"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface InkWriteTextProps extends Omit<TextBaseProps, "children"> {
  /** The words to write. Plain text. */
  children: string;
  /** Seconds the pen takes from the first letter to the last. Default 1.8. */
  duration?: number;
  /** Ink color. Default currentColor. */
  color?: string;
  /** Outline width, in percent of the font size (0.5..8). Default 2.4. */
  strokeWidth?: number;
  /** Fill the letters with ink once they are written. Default true. */
  fill?: boolean;
  /** Show a pen nib that leads the writing. Default true. */
  nib?: boolean;
  /** Font family for the letters. Default a handwriting stack ending in cursive. */
  font?: string;
}
const FONT = "'Segoe Script', 'Bradley Hand', 'Snell Roundhand', 'Brush Script MT', cursive";
/** Letters are laid out at 100 units per em; the root sizes the svg in em, so it follows font-size. */
const UNIT = 100;
const HEIGHT = 140;
const BASELINE = 104;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** Width estimate (in units) used on the server and before the letters are measured. */
export function estimateInkWidth(text: string): number {
  return Math.max(UNIT, Array.from(text).length * UNIT * 0.52);
}
/**
 * Handwritten headline: a pen nib moves left to right while each letter's outline is drawn in ink,
 * then the letters fill in. The real text stays in the accessibility tree; the drawing is
 * decorative. Under reduced motion the words are simply there, already inked.
 */
export const InkWriteText = React.forwardRef<HTMLElement, InkWriteTextProps>(function InkWriteText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 1.8,
    color = "currentColor",
    strokeWidth = 2.4,
    fill = true,
    nib = true,
    font = FONT,
    children,
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const textRef = React.useRef<SVGTextElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const text = typeof children === "string" ? children : String(children ?? "");
  const mid = `pui-ink-${React.useId().replace(/:/g, "")}`;
  const [measured, setMeasured] = React.useState<number | null>(null);
  const sw = clamp(strokeWidth, 0.5, 8);
  const pad = sw * 2 + 8;
  useIsomorphicLayoutEffect(() => {
    const el = textRef.current;
    if (!el || typeof el.getComputedTextLength !== "function") return;
    const len = el.getComputedTextLength();
    if (len > 0) setMeasured(len);
  }, [text, font]);
  const width = (measured ?? estimateInkWidth(text)) + pad * 2;
  const dur = Math.max(0.2, Number.isFinite(duration) ? duration : 1.8);
  const write = reduced ? { duration: 0 } : { duration: dur, delay, ease: easings.inOut };
  const MotionTag = motionTagMap[as];
  return (
    <MotionTag ref={mergedRef} data-state={shown ? "visible" : "hidden"} {...props} className={cn(blockReset, "relative inline-block align-baseline leading-none", className)}>
      <span className={cn(blockReset, "absolute -m-px h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)]")}>{text}</span>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width.toFixed(1)} ${HEIGHT}`}
        className={cn(blockReset, "inline-block overflow-visible align-[-0.32em]")}
        style={{ height: `${HEIGHT / UNIT}em`, width: `${(width / UNIT).toFixed(3)}em` }}
      >
        <defs>
          <mask id={`${mid}`} maskUnits="userSpaceOnUse">
            <motion.rect
              y={0}
              height={HEIGHT}
              fill="white"
              initial={reduced ? false : { width: 0 }}
              animate={{ width: shown ? width : 0 }}
              transition={write}
            />
          </mask>
        </defs>
        <g mask={`url(#${mid})`}>
          <motion.text
            ref={textRef}
            x={pad}
            y={BASELINE}
            fontSize={UNIT}
            fontFamily={font}
            fill={color}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={600}
            initial={reduced ? false : { strokeDashoffset: 600, fillOpacity: 0 }}
            animate={shown ? { strokeDashoffset: 0, fillOpacity: fill ? 1 : 0 } : { strokeDashoffset: 600, fillOpacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { strokeDashoffset: { duration: dur * 1.1, delay, ease: easings.out }, fillOpacity: { duration: 0.5, delay: delay + dur * 0.8 } }
            }
          >
            {text}
          </motion.text>
        </g>
        {nib && !reduced ? (
          <motion.circle
            cy={BASELINE - 34}
            r={Math.max(4, sw * 2.2)}
            fill={color}
            initial={{ cx: pad, opacity: 0 }}
            animate={shown ? { cx: width - pad, opacity: [0, 1, 1, 0] } : { cx: pad, opacity: 0 }}
            transition={{ cx: write, opacity: { duration: dur, delay, times: [0, 0.08, 0.85, 1] } }}
          />
        ) : null}
      </svg>
    </MotionTag>
  );
});
