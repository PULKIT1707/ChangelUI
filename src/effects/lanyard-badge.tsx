"use client";
import { motion, useSpring, useTransform } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LanyardBadgeProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Accessible name of the badge card. Default "Badge". */
  label?: string;
  /** Strap length in px. Default 140. */
  strapLength?: number;
  /** Text printed along the strap, repeated. */
  strapText?: string;
  /** Class for the strap (color, texture). Defaults to the primary color. */
  strapClassName?: string;
  /** Class for the card. */
  cardClassName?: string;
  /** Drop in from above the first time it scrolls into view. Default true. */
  dropIn?: boolean;
  /** Largest swing in degrees. Default 55. */
  maxAngle?: number;
}

/**
 * An event badge hanging from a lanyard. Drag it and it swings on a spring around the clip, then
 * wobbles back to rest; arrow keys give it a nudge. It drops in on first view, catches a moving
 * glare as it swings, and hangs still under reduced motion.
 */
export const LanyardBadge = React.forwardRef<HTMLDivElement, LanyardBadgeProps>(function LanyardBadge(
  {
    label = "Badge",
    strapLength = 140,
    strapText,
    strapClassName,
    cardClassName,
    dropIn = true,
    maxAngle = 55,
    className,
    children,
    ...props
  },
  ref,
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const shown = useInViewTrigger(rootRef, { once: true });
  const angle = useSpring(0, springs.wobbly);
  const tilt = useTransform(angle, [-maxAngle, maxAngle], [18, -18]);
  const glare = useTransform(angle, [-maxAngle, maxAngle], ["0%", "100%"]);
  const dragging = React.useRef(false);
  const [held, setHeld] = React.useState(false);

  const clamp = (v: number) => Math.max(-maxAngle, Math.min(maxAngle, v));

  const follow = (event: React.PointerEvent) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = Math.max(20, event.clientY - rect.top);
    angle.set(clamp((-Math.atan2(dx, dy) * 180) / Math.PI));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    dragging.current = true;
    setHeld(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    follow(event);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) follow(event);
  };
  const release = () => {
    if (!dragging.current) return;
    dragging.current = false;
    setHeld(false);
    angle.set(0);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (reduced || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const dir = event.key === "ArrowLeft" ? 1 : -1;
    angle.jump(clamp(dir * maxAngle * 0.6));
    angle.set(0);
  };

  const drop = dropIn && !reduced;

  return (
    <div
      ref={mergedRef}
      data-state={reduced ? "static" : held ? "held" : "resting"}
      {...props}
      className={cn(blockReset, "relative flex flex-col items-center", className)}
    >
      <span aria-hidden="true" className={cn(blockReset, "relative z-10 h-3 w-10 rounded-pui-full bg-pui-foreground/80")} />
      <motion.div
        className={cn(blockReset, "-mt-1.5 flex flex-col items-center")}
        style={{ rotate: reduced ? 0 : angle, transformOrigin: "50% 0%" }}
        initial={drop ? { y: -strapLength - 80, opacity: 0 } : false}
        animate={drop ? (shown ? { y: 0, opacity: 1 } : undefined) : undefined}
        transition={springs.bouncy}
      >
        <span
          aria-hidden="true"
          style={{ height: strapLength }}
          className={cn(
            blockReset,
            "relative flex w-7 justify-center overflow-hidden bg-pui-primary text-pui-primary-foreground shadow-[inset_-3px_0_0_rgb(0_0_0/0.12)]",
            strapClassName,
          )}
        >
          {strapText ? (
            <span
              className={cn(
                blockReset,
                "pt-2 text-[10px] leading-none font-bold tracking-[0.3em] whitespace-nowrap uppercase [writing-mode:vertical-rl]",
              )}
            >
              {Array.from({ length: 6 }, () => strapText).join("  ·  ")}
            </span>
          ) : null}
        </span>
        <span aria-hidden="true" className={cn(blockReset, "h-4 w-5 rounded-b-pui-md border-2 border-t-0 border-pui-muted-foreground")} />
        <motion.div
          role="group"
          aria-label={label}
          aria-roledescription="badge"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={onKeyDown}
          style={{ rotateY: reduced ? 0 : tilt, transformPerspective: 700 }}
          className={cn(
            blockReset,
            focusRing,
            "relative -mt-1 w-56 touch-none overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-pui-lg select-none",
            reduced ? "cursor-default" : held ? "cursor-grabbing" : "cursor-grab",
            cardClassName,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(blockReset, "absolute top-2.5 left-1/2 h-2 w-10 -translate-x-1/2 rounded-pui-full bg-pui-muted ring-1 ring-pui-border")}
          />
          {children}
          {reduced ? null : (
            <motion.span
              aria-hidden="true"
              className={cn(blockReset, "pointer-events-none absolute inset-0 mix-blend-overlay")}
              style={{
                backgroundImage:
                  "linear-gradient(105deg, transparent 30%, color-mix(in oklab, white 55%, transparent) 48%, transparent 62%)",
                backgroundSize: "250% 100%",
                backgroundPositionX: glare,
              }}
            />
          )}
        </motion.div>
      </motion.div>
    </div>
  );
});
