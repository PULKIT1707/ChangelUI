"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ExtrudeTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Extrusion depth in px (one shadow layer per px), 1-24. Default 8. */
  depth?: number;
  /** Side color of the letters. Default: the text color blended into the page background. */
  color?: string;
  /** Direction the letters extrude toward, in degrees (0 = right, 90 = down). Default 135. */
  angle?: number;
  /** Extrude away from the pointer, as if it were a light. Default true. */
  followPointer?: boolean;
  /** Entrance seconds. Default 0.6. */
  duration?: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * `text-shadow` value for a solid extrusion `depth` px deep toward `angle` degrees, plus a soft
 * contact shadow. Exported for tests and for static use in your own CSS.
 */
export function extrudeShadow(depth: number, angle: number, color: string): string {
  const d = Math.min(24, Math.max(1, Math.round(depth)));
  const rad = (angle * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const layers: string[] = [];
  for (let i = 1; i <= d; i++) layers.push(`${round(ux * i)}px ${round(uy * i)}px 0 ${color}`);
  layers.push(`${round(ux * (d + 4))}px ${round(uy * (d + 4))}px ${d + 6}px color-mix(in oklab, ${color} 45%, transparent)`);
  return layers.join(", ");
}

const hidden = { opacity: 0, y: 10 };
const visible = { opacity: 1, y: 0 };

/**
 * Display text with solid, block-letter depth for launch pages, big stat callouts and game or
 * event titles. The extrusion leans away from the pointer as it moves around the page, so the
 * headline feels lit by it. The text itself is unchanged for assistive technology; reduced motion
 * keeps a still extrusion at `angle`.
 */
export const ExtrudeText = React.forwardRef<HTMLElement, ExtrudeTextProps>(function ExtrudeText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.6,
    depth = 8,
    color = "color-mix(in oklab, currentColor 45%, var(--pui-background))",
    angle = 135,
    followPointer = true,
    className,
    style,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const a = Number.isFinite(angle) ? angle : 135;
  const d = Number.isFinite(depth) ? depth : 8;
  const leaning = followPointer && !reduced;
  React.useEffect(() => {
    const el = localRef.current;
    if (!leaning || !el || typeof window === "undefined") return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - px;
      const dy = rect.top + rect.height / 2 - py;
      // Pointer near the center: fall back to the resting angle instead of flickering.
      const next = Math.hypot(dx, dy) < 24 ? a : (Math.atan2(dy, dx) * 180) / Math.PI;
      el.style.textShadow = extrudeShadow(d, next, color);
    };
    const onMove = (event: PointerEvent) => {
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      el.style.textShadow = extrudeShadow(d, a, color);
    };
  }, [leaning, a, d, color]);
  const MotionTag = motionTagMap[as];
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? "visible" : "hidden"}
      initial={reduced ? false : hidden}
      animate={shown ? visible : hidden}
      transition={reduced ? { duration: 0 } : { duration, delay, ease: easings.out }}
      {...props}
      style={{ textShadow: extrudeShadow(d, a, color), ...style }}
      className={cn(blockReset, "inline-block", className)}
    />
  );
});
