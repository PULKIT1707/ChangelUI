"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CurtainRevealProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /**
   * "inView" (default) parts the curtains the first time the element scrolls into view, "mount"
   * parts them right away, and "scroll" ties the opening to scroll progress.
   */
  trigger?: "inView" | "mount" | "scroll";
  /** Seconds before the curtains part (timed triggers). Default 0.3. */
  delay?: number;
  /** Seconds the parting takes (timed triggers). Default 1.1. */
  duration?: number;
  /** Optional title printed across the seam; it splits with the curtains. Decorative. */
  caption?: React.ReactNode;
  /** Class for each curtain panel (colors, texture). Defaults to the primary color. */
  curtainClassName?: string;
  /** Scroll box for trigger="scroll". Defaults to the window. */
  container?: React.RefObject<HTMLElement | null>;
}

const folds =
  "repeating-linear-gradient(90deg, color-mix(in oklab, black 16%, transparent) 0 2px, transparent 2px 22px, color-mix(in oklab, white 10%, transparent) 22px 26px, transparent 26px 44px)";

function Panel({
  side,
  x,
  timed,
  open,
  delay,
  duration,
  caption,
  className,
}: {
  side: "left" | "right";
  x?: MotionValue<string>;
  timed: boolean;
  open: boolean;
  delay: number;
  duration: number;
  caption?: React.ReactNode;
  className?: string;
}) {
  const away = side === "left" ? "-101%" : "101%";
  return (
    <motion.div
      aria-hidden="true"
      data-curtain={side}
      className={cn(
        blockReset,
        "pointer-events-none absolute inset-y-0 z-10 w-1/2 overflow-hidden bg-pui-primary text-pui-primary-foreground",
        side === "left" ? "left-0 shadow-[8px_0_24px_-12px_rgb(0_0_0/0.5)]" : "right-0 shadow-[-8px_0_24px_-12px_rgb(0_0_0/0.5)]",
        className,
      )}
      style={x ? { x } : undefined}
      initial={false}
      animate={timed ? { x: open ? away : "0%" } : undefined}
      transition={{ duration, delay, ease: easings.inOut }}
    >
      <span aria-hidden="true" className={cn(blockReset, "absolute inset-0")} style={{ backgroundImage: folds }} />
      <span
        aria-hidden="true"
        className={cn(blockReset, "absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent")}
      />
      {caption ? (
        <span
          className={cn(
            blockReset,
            "absolute inset-y-0 flex w-[200%] items-center justify-center px-6 text-center text-2xl font-semibold tracking-tight sm:text-4xl",
            side === "left" ? "left-0" : "right-0",
          )}
        >
          {caption}
        </span>
      ) : null}
    </motion.div>
  );
}

/**
 * Two curtain panels cover the content and part to reveal it, on mount, on first view or linked to
 * scroll. The content stays in the DOM, readable and interactive the whole time (the curtains are
 * aria-hidden and ignore the pointer), and under reduced motion there are no curtains at all.
 */
export const CurtainReveal = React.forwardRef<HTMLDivElement, CurtainRevealProps>(function CurtainReveal(
  {
    trigger = "inView",
    delay = 0.3,
    duration = 1.1,
    caption,
    curtainClassName,
    container,
    className,
    children,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const timed = trigger !== "scroll";
  const inView = useInViewTrigger(localRef, { trigger: trigger === "mount" ? "mount" : "inView", once: true });
  const { scrollYProgress } = useScroll({
    target: localRef,
    container,
    offset: ["start end", "center center"],
  });
  const leftX = useTransform(scrollYProgress, [0.15, 1], ["0%", "-101%"], { clamp: true });
  const rightX = useTransform(scrollYProgress, [0.15, 1], ["0%", "101%"], { clamp: true });
  const open = timed && inView;
  const shared = { timed, open, delay, duration, caption, className: curtainClassName };

  return (
    <div
      ref={mergedRef}
      data-state={reduced ? "static" : timed ? (open ? "open" : "closed") : "scroll"}
      {...props}
      className={cn(blockReset, "relative overflow-hidden", className)}
    >
      {children}
      {reduced ? null : (
        <>
          <Panel side="left" x={timed ? undefined : leftX} {...shared} />
          <Panel side="right" x={timed ? undefined : rightX} {...shared} />
        </>
      )}
    </div>
  );
});
