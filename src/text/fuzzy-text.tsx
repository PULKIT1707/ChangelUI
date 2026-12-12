"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers, mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FuzzyTextProps extends TextBaseProps {
  children: React.ReactNode;
  /** Resting distortion in px (0..20). Default 3. */
  intensity?: number;
  /** Distortion in px while hovered or focused (0..40). Default 12. */
  hoverIntensity?: number;
  /** Keep jittering at rest; false only fuzzes on hover. Default true. */
  jitter?: boolean;
  /** Seconds for the entrance. Default 0.5. */
  duration?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
const hidden = { opacity: 0 };
const visible = { opacity: 1 };

/**
 * Text that buzzes like a detuned analog signal: an SVG turbulence filter shears it in fine
 * horizontal streaks, calm at rest and loud on hover or focus. The text stays real, selectable text;
 * reduced motion renders it crisp with no filter.
 */
export const FuzzyText = React.forwardRef<HTMLElement, FuzzyTextProps>(function FuzzyText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.5,
    intensity = 3,
    hoverIntensity = 12,
    jitter = true,
    children,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const [hot, setHot] = React.useState(false);
  const filterId = `pui-fuzz-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const turbRef = React.useRef<SVGFETurbulenceElement>(null);
  const mapRef = React.useRef<SVGFEDisplacementMapElement>(null);
  const rest = jitter ? clamp(intensity, 0, 20) : 0;
  const peak = clamp(hoverIntensity, 0, 40);
  const target = hot ? peak : rest;

  React.useEffect(() => {
    if (reduced) return;
    const map = mapRef.current;
    const turb = turbRef.current;
    if (!map || !turb) return;
    let frame = 0;
    let last = 0;
    let scale = Number(map.getAttribute("scale")) || 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 50) return;
      last = now;
      scale += (target - scale) * 0.35;
      map.setAttribute("scale", scale.toFixed(2));
      if (scale > 0.1) turb.setAttribute("seed", String(Math.floor(Math.random() * 1000)));
      if (Math.abs(target - scale) < 0.05 && target === 0) {
        map.setAttribute("scale", "0");
        cancelAnimationFrame(frame);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, target]);

  const MotionTag = motionTagMap[as];
  return (
    <MotionTag
      ref={mergedRef}
      data-state={shown ? "visible" : "hidden"}
      data-hot={hot ? "" : undefined}
      initial={reduced ? false : hidden}
      animate={shown ? visible : hidden}
      transition={reduced ? { duration: 0 } : { duration, delay, ease: easings.out }}
      onPointerEnter={composeEventHandlers(onPointerEnter, () => setHot(true))}
      onPointerLeave={composeEventHandlers(onPointerLeave, () => setHot(false))}
      {...props}
      style={reduced ? style : { ...style, filter: `url(#${filterId})` }}
      className={cn(blockReset, "relative inline-block", className)}
    >
      {!reduced && (
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute size-0">
          <filter id={filterId} x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.002 0.9" numOctaves={1} seed={1} result="noise" />
            <feDisplacementMap ref={mapRef} in="SourceGraphic" in2="noise" scale={rest} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </MotionTag>
  );
});
