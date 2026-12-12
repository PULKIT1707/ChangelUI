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
export interface StretchTextProps extends Omit<TextBaseProps, "children"> {
  /** The headline. Plain text, so every letter can stretch. */
  children: string;
  /** Smallest font size in px when fitting. Default 16. */
  minSize?: number;
  /** Largest font size in px when fitting. Default 320. */
  maxSize?: number;
  /** Font size in px before the first measurement (server render). Default 64. */
  initialSize?: number;
  /** Letters near the pointer grow taller on hover. Default true. */
  stretchOnHover?: boolean;
  /** How tall the letter under the pointer gets (1..2.5). Default 1.45. */
  stretch?: number;
  /** Letters rise from the baseline on entrance. Default true. */
  rise?: boolean;
  /** Seconds between letters on entrance. Default 0.03. */
  stagger?: number;
}
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** Next font size so the measured line fills the available width, clamped; null when nothing changes. */
export function fitFontSize(current: number, textWidth: number, boxWidth: number, min: number, max: number): number | null {
  if (!(textWidth > 0) || !(boxWidth > 0)) return null;
  const next = clamp((current * boxWidth) / textWidth, min, max);
  return Math.abs(next - current) < 0.5 ? null : Math.round(next * 10) / 10;
}
/**
 * Poster headline that sizes itself to fill its container's width exactly, on one line, and
 * re-fits on resize. Letters rise in on entrance and the ones near the pointer stretch taller.
 * The visible letters are aria-hidden; the element reads as the plain text.
 */
export const StretchText = React.forwardRef<HTMLElement, StretchTextProps>(function StretchText(
  {
    as = "p",
    trigger = "inView",
    once = true,
    delay = 0,
    children,
    minSize = 16,
    maxSize = 320,
    initialSize = 64,
    stretchOnHover = true,
    stretch = 1.45,
    rise = true,
    stagger = 0.03,
    className,
    style,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const lineRef = React.useRef<HTMLSpanElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const [size, setSize] = React.useState(() => clamp(initialSize, minSize, maxSize));
  const [near, setNear] = React.useState<number | null>(null);
  const [touched, setTouched] = React.useState(false);
  const sizeRef = React.useRef(size);
  sizeRef.current = size;
  const text = typeof children === "string" ? children : String(children ?? "");
  const letters = React.useMemo(() => Array.from(text), [text]);
  const peak = clamp(stretch, 1, 2.5);
  React.useEffect(() => {
    const box = localRef.current;
    const line = lineRef.current;
    if (!box || !line || typeof ResizeObserver === "undefined") return;
    const fit = () => {
      const styles = getComputedStyle(box);
      const inner = box.clientWidth - parseFloat(styles.paddingLeft || "0") - parseFloat(styles.paddingRight || "0");
      const next = fitFontSize(sizeRef.current, line.scrollWidth, inner, minSize, maxSize);
      if (next !== null) setSize(next);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    ro.observe(line);
    return () => ro.disconnect();
  }, [minSize, maxSize, text]);
  const MotionTag = motionTagMap[as];
  const shown = active || reduced;
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (!stretchOnHover || reduced || e.pointerType === "touch") return;
    const line = lineRef.current;
    if (!line) return;
    const kids = line.children;
    let best = 0;
    let dist = Infinity;
    for (let i = 0; i < kids.length; i++) {
      const r = kids[i]!.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - e.clientX);
      if (d < dist) {
        dist = d;
        best = i;
      }
    }
    setNear(best);
    if (!touched) setTouched(true);
  };
  return (
    <MotionTag
      ref={mergedRef}
      aria-label={text}
      data-state={shown ? "shown" : "hidden"}
      {...props}
      onPointerMove={onMove}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
        onPointerLeave?.(e);
        setNear(null);
      }}
      style={{ ...style, fontSize: size, lineHeight: 1 }}
      className={cn(blockReset, "block w-full overflow-x-clip whitespace-nowrap font-black tracking-tight", className)}
    >
      <span ref={lineRef} aria-hidden="true" className={cn(blockReset, "inline-flex items-end")}>
        {letters.map((ch, i) => {
          const d = near === null ? Infinity : Math.abs(i - near);
          const grow = d === Infinity ? 1 : 1 + (peak - 1) * Math.max(0, 1 - d / 3);
          return (
            <motion.span
              key={i}
              className={cn(blockReset, "inline-block origin-bottom whitespace-pre")}
              initial={reduced || !rise ? false : { scaleY: 0, opacity: 0 }}
              animate={shown ? { scaleY: grow, opacity: 1 } : { scaleY: rise ? 0 : 1, opacity: rise ? 0 : 1 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : touched
                    ? springs.snappy
                    : { duration: 0.5, delay: delay + i * stagger, ease: easings.out }
              }
            >
              {ch}
            </motion.span>
          );
        })}
      </span>
    </MotionTag>
  );
});
