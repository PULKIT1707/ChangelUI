"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type NeonIntensity = "soft" | "normal" | "bright";
export interface NeonTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Tube color. Default var(--pui-chart-1). */
  color?: string;
  /** Glow strength. Default "normal". */
  intensity?: NeonIntensity;
  /** Flicker now and then after lighting up. Default true. */
  flicker?: boolean;
  /** Seconds for the ignition. Default 1.2. */
  duration?: number;
  /** Seconds between ambient flickers. Default 5. */
  flickerEvery?: number;
}
const scale: Record<NeonIntensity, number> = { soft: 0.6, normal: 1, bright: 1.6 };
/** text-shadow for a neon glow in `color`. Exported for tests and custom signs. */
export function neonShadow(color: string, intensity: NeonIntensity = "normal"): string {
  const k = scale[intensity];
  const r = (n: number) => `${Math.round(n * k * 10) / 10}px`;
  return [
    `0 0 ${r(1)} ${color}`,
    `0 0 ${r(6)} ${color}`,
    `0 0 ${r(16)} color-mix(in oklab, ${color} 75%, transparent)`,
    `0 0 ${r(36)} color-mix(in oklab, ${color} 50%, transparent)`,
  ].join(", ");
}
/**
 * Display text that lights up like a neon sign: a stuttering ignition when it enters the
 * viewport, then an occasional flicker. For event pages, launch heroes and night-mode banners.
 * The text is real, selectable text; reduced motion shows it lit and steady.
 */
export const NeonText = React.forwardRef<HTMLElement, NeonTextProps>(function NeonText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 1.2,
    color = "var(--pui-chart-1)",
    intensity = "normal",
    flicker = true,
    flickerEvery = 5,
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
  const [lit, setLit] = React.useState(false);
  const shown = active || reduced;
  const MotionTag = motionTagMap[as];
  const ambient = flicker && lit && !reduced && shown;
  const animate = !shown
    ? { opacity: 0.18 }
    : ambient
      ? { opacity: [1, 0.55, 1, 0.8, 1] }
      : { opacity: flicker && !reduced ? [0.18, 1, 0.3, 1, 0.55, 1] : 1 };
  const transition = reduced
    ? { duration: 0 }
    : ambient
      ? { duration: 0.35, repeat: Infinity, repeatDelay: Math.max(0.5, flickerEvery), ease: "linear" as const }
      : { duration, delay, times: flicker ? [0, 0.12, 0.2, 0.42, 0.55, 1] : undefined, ease: "easeOut" as const };
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? (lit || reduced ? "lit" : "igniting") : "off"}
      initial={reduced ? false : { opacity: 0.18 }}
      animate={animate}
      transition={transition}
      onAnimationComplete={() => {
        if (shown && !lit) setLit(true);
      }}
      {...props}
      style={{ color, textShadow: shown ? neonShadow(color, intensity) : "none", ...style }}
      className={cn(blockReset, "inline-block transition-[text-shadow] duration-300", className)}
    />
  );
});
