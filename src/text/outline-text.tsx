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
export interface OutlineTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Radius of the pointer spotlight in px. Default 140. */
  radius?: number;
  /** Outline width in px. Default 1.5. */
  strokeWidth?: number;
  /** CSS background painted inside the letters where the spotlight falls. Default a theme gradient. */
  fill?: string;
  /** Show the fill everywhere, with no spotlight. Default false. */
  filled?: boolean;
  /** Seconds for the entrance fade. Default 0.5. */
  duration?: number;
}
const DEFAULT_FILL = "linear-gradient(100deg,var(--pui-chart-1),var(--pui-chart-3) 45%,var(--pui-chart-5))";
/**
 * Outlined display type with a gradient fill revealed under a soft spotlight that follows the
 * pointer. The outline is the real, selectable text; keyboard focus, `filled` or reduced motion
 * show the fill everywhere.
 */
export const OutlineText = React.forwardRef<HTMLElement, OutlineTextProps>(function OutlineText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.5,
    radius = 140,
    strokeWidth = 1.5,
    fill = DEFAULT_FILL,
    filled = false,
    children,
    className,
    style,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const [tracking, setTracking] = React.useState(false);
  const shown = active || reduced;
  const full = filled || reduced;
  const MotionTag = motionTagMap[as];
  const r = Math.max(20, Number.isFinite(radius) ? radius : 140);
  const mask = full ? undefined : `radial-gradient(circle ${r}px at var(--pui-ot-x,50%) var(--pui-ot-y,50%),#000 35%,transparent 100%)`;
  return (
    <MotionTag
      ref={mergedRef}
      data-state={full ? "filled" : tracking ? "tracking" : "idle"}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
      transition={reduced ? { duration: 0 } : { duration, delay, ease: easings.out }}
      {...props}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        onPointerMove?.(e);
        const el = localRef.current;
        if (!el || full || e.pointerType === "touch") return;
        const box = el.getBoundingClientRect();
        el.style.setProperty("--pui-ot-x", `${e.clientX - box.left}px`);
        el.style.setProperty("--pui-ot-y", `${e.clientY - box.top}px`);
        if (!tracking) setTracking(true);
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
        onPointerLeave?.(e);
        setTracking(false);
      }}
      style={{ ...style, WebkitTextStroke: `${strokeWidth}px currentColor` }}
      className={cn(blockReset, "group/ot relative inline-block [-webkit-text-fill-color:transparent]", className)}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn(
          blockReset,
          "pointer-events-none absolute inset-0 select-none bg-clip-text [-webkit-text-stroke:0] [-webkit-text-fill-color:transparent]",
          "[mask-image:var(--pui-ot-mask)] group-focus-within/ot:[mask-image:none]",
          !full && "opacity-0 transition-opacity duration-300 group-focus-within/ot:opacity-100 group-focus-visible/ot:opacity-100",
          !full && tracking && "opacity-100",
        )}
        style={{ backgroundImage: fill, "--pui-ot-mask": mask ?? "none" } as React.CSSProperties}
      >
        {children}
      </span>
    </MotionTag>
  );
});
