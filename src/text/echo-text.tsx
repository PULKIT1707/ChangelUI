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
export type EchoDirection = "down" | "up" | "left" | "right" | "down-right" | "down-left";
export interface EchoTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Number of echo copies behind the text (1..8). Default 4. */
  layers?: number;
  /** Distance between echoes in px. Default 6. */
  offset?: number;
  /** Where the echoes trail. Default "down-right". */
  direction?: EchoDirection;
  /** Echoes as outlines (true) or solid, fading copies (false). Default true. */
  outline?: boolean;
  /** Echo color, any CSS color. Default the current text color. */
  color?: string;
  /** Spread the echoes further on hover and focus. Default true. */
  spreadOnHover?: boolean;
  /** Seconds for the entrance. Default 0.6. */
  duration?: number;
}
const VECTORS: Record<EchoDirection, readonly [number, number]> = {
  down: [0, 1],
  up: [0, -1],
  left: [-1, 0],
  right: [1, 0],
  "down-right": [0.75, 0.75],
  "down-left": [-0.75, 0.75],
};
/**
 * Poster-style echo type: outlined (or fading solid) copies trail behind the headline, fan out
 * from it on entrance and spread further on hover or focus. The front layer is the real text;
 * every echo is aria-hidden.
 */
export const EchoText = React.forwardRef<HTMLElement, EchoTextProps>(function EchoText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.6,
    layers = 4,
    offset = 6,
    direction = "down-right",
    outline = true,
    color,
    spreadOnHover = true,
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
  const [spread, setSpread] = React.useState(false);
  const MotionTag = motionTagMap[as];
  const n = Math.round(Math.min(Math.max(Number.isFinite(layers) ? layers : 4, 1), 8));
  const [vx, vy] = VECTORS[direction];
  const shown = active || reduced;
  const k = spread && spreadOnHover && !reduced ? 1.7 : 1;
  const echoColor = color ?? "currentColor";
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? "shown" : "hidden"}
      {...props}
      onPointerEnter={(e: React.PointerEvent<HTMLElement>) => {
        onPointerEnter?.(e);
        setSpread(true);
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
        onPointerLeave?.(e);
        setSpread(false);
      }}
      onFocus={(e: React.FocusEvent<HTMLElement>) => {
        onFocus?.(e);
        setSpread(true);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        onBlur?.(e);
        setSpread(false);
      }}
      style={style}
      className={cn(blockReset, "relative isolate inline-block", className)}
    >
      {Array.from({ length: n }, (_, i) => {
        const step = n - i;
        const dist = step * offset * k;
        const fade = 1 - (step - 1) / (n + 1);
        return (
          <motion.span
            key={i}
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute inset-0 -z-10 select-none")}
            style={
              outline
                ? { WebkitTextStroke: `1px ${echoColor}`, WebkitTextFillColor: "transparent", opacity: fade }
                : { color: echoColor, opacity: fade * 0.45 }
            }
            initial={reduced ? false : { x: 0, y: 0, opacity: 0 }}
            animate={shown ? { x: vx * dist, y: vy * dist, opacity: outline ? fade : fade * 0.45 } : { x: 0, y: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : spread ? springs.smooth : { duration, delay: delay + 0.1 + i * 0.05, ease: easings.out }}
          >
            {children}
          </motion.span>
        );
      })}
      <motion.span
        className={cn(blockReset, "relative inline-block")}
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
        transition={reduced ? { duration: 0 } : { duration: duration * 0.7, delay, ease: easings.out }}
      >
        {children}
      </motion.span>
    </MotionTag>
  );
});
