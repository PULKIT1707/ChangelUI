"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface ElasticDividerProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Height of the hit area in px; the line sits in the middle. Default 64. */
  height?: number;
  /** How far the line follows the pointer, 0 to 1. Default 0.8. */
  strength?: number;
  /** Line width in px. Default 1. */
  strokeWidth?: number;
  /** Wobble after release, 0 (none) to 1 (lots). Default 0.6. */
  wobble?: number;
}
const VIEW_W = 1000;
/**
 * A hairline section divider that bends toward the pointer as it crosses and springs back with a
 * damped wobble when the pointer leaves. It is a plain separator to assistive tech, and a straight
 * line under reduced motion or on touch.
 */
export const ElasticDivider = React.forwardRef<HTMLDivElement, ElasticDividerProps>(function ElasticDivider(
  { height = 64, strength = 0.8, strokeWidth = 1, wobble = 0.6, className, style, onPointerMove, onPointerLeave, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const hgt = Math.max(16, height);
  const mid = hgt / 2;
  const pull = Math.min(1, Math.max(0, strength));
  const bx = useMotionValue(VIEW_W / 2);
  const by = useMotionValue(0);
  const my = useMotionValue(mid);
  React.useEffect(() => my.set(mid), [my, mid]);
  const d = useTransform(() => {
    const m = my.get();
    return `M0 ${m} Q${bx.get().toFixed(1)} ${(m + by.get() * 2).toFixed(1)} ${VIEW_W} ${m}`;
  });
  const [bent, setBent] = React.useState(false);
  const release = () => {
    setBent(false);
    const w = Math.min(1, Math.max(0, wobble));
    animate(by, 0, { type: "spring", stiffness: 380, damping: 4 + (1 - w) * 30, mass: 0.6 });
  };
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      data-state={bent ? "bent" : "rest"}
      {...props}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (reduced || e.pointerType === "touch") return;
        const box = e.currentTarget.getBoundingClientRect();
        if (box.width === 0) return;
        by.stop();
        bx.set(((e.clientX - box.left) / box.width) * VIEW_W);
        by.set((e.clientY - box.top - mid) * pull);
        if (!bent) setBent(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (bent) release();
      }}
      style={{ height: hgt, ...style }}
      className={cn(blockReset, "w-full text-pui-border", className)}
    >
      <svg aria-hidden="true" focusable="false" width="100%" height={hgt} viewBox={`0 0 ${VIEW_W} ${hgt}`} preserveAspectRatio="none" className="block overflow-visible">
        <motion.path d={d} fill="none" stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      </svg>
    </div>
  );
});
