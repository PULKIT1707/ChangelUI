"use client";
import { AnimatePresence, motion, useScroll } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { XIcon } from "../lib/icons";
import { durations, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
type ElementRef = React.RefObject<Element | null>;
export interface StickyCtaProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** The bar's content: a short pitch and the main action. */
  children: React.ReactNode;
  /** Calls to action to stand in for, usually the hero's: the bar shows once every one has scrolled out above the view. With none, it shows after `threshold` px of scrolling. */
  watch?: readonly ElementRef[];
  /** Sections with their own call to action (pricing, footer form): the bar hides while any of them is on screen, so the action is never shown twice. */
  hideWhen?: readonly ElementRef[];
  /** Scroll container. Default: the page. */
  container?: React.RefObject<HTMLElement | null>;
  /** Default "bottom". */
  side?: "bottom" | "top";
  /** "fixed" pins to the viewport; "absolute" pins to the nearest positioned ancestor (for scroll boxes). Default "fixed". */
  strategy?: "fixed" | "absolute";
  /** "bar" spans the edge; "floating" is a centered capsule. Default "bar". */
  variant?: "bar" | "floating";
  /** Scroll distance in px that shows the bar when nothing is watched. Default 320. */
  threshold?: number;
  /** Force it shown or hidden, skipping the scroll logic. */
  open?: boolean;
  /** Called when the bar shows or hides. */
  onVisibleChange?: (visible: boolean) => void;
  /** Adds a close button; a closed bar stays away until remount. Default false. */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** A hairline that fills with scroll progress along the inner edge. Default false. */
  progress?: boolean;
  /** Accessible name of the region. Default "Quick actions". */
  label?: string;
  /** Classes for the inner bar (background, padding, max width). */
  barClassName?: string;
}
function ProgressLine({ container, side }: { container?: React.RefObject<HTMLElement | null>; side: "top" | "bottom" }) {
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  return (
    <motion.span
      aria-hidden="true"
      className={cn(blockReset, "pointer-events-none absolute inset-x-0 block h-0.5 origin-left bg-pui-primary", side === "bottom" ? "top-0" : "bottom-0")}
      style={{ scaleX: scrollYProgress }}
    />
  );
}
/**
 * A call to action that follows the reader. It slides in once the page's own call to action (the
 * hero button) scrolls out of view, and slides away again while a section with its own call to
 * action is on screen, so the action is always one tap away and never shown twice. Focus inside it
 * keeps it put; it is a labelled region, respects the safe area, and fades in place under reduced
 * motion.
 */
export const StickyCta = React.forwardRef<HTMLDivElement, StickyCtaProps>(function StickyCta(
  {
    children,
    watch,
    hideWhen,
    container,
    side = "bottom",
    strategy = "fixed",
    variant = "bar",
    threshold = 320,
    open: openProp,
    onVisibleChange,
    dismissible = false,
    onDismiss,
    progress = false,
    label = "Quick actions",
    barClassName,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [passed, setPassed] = React.useState(false);
  const [blocked, setBlocked] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const watchRef = useLatestRef(watch);
  const hideRef = useLatestRef(hideWhen);
  const watchCount = watch?.length ?? 0;
  const hideCount = hideWhen?.length ?? 0;
  // Measured on scroll and resize (one read per frame) rather than with IntersectionObserver, which
  // misses jumps (End key, anchor links, scroll restoration) that skip over a target without it ever
  // intersecting. Watched calls to action count as passed once their bottom is above the view;
  // any hideWhen section overlapping the view hides the bar.
  React.useEffect(() => {
    const root = container?.current ?? null;
    const scroller: HTMLElement | Window = root ?? window;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const view = root ? root.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const watched = (watchRef.current ?? []).map((r) => r.current).filter((el): el is Element => el !== null);
      const hiders = (hideRef.current ?? []).map((r) => r.current).filter((el): el is Element => el !== null);
      setPassed(
        watched.length === 0
          ? (root ? root.scrollTop : window.scrollY) > threshold
          : watched.every((el) => el.getBoundingClientRect().bottom <= view.top + 1),
      );
      setBlocked(
        hiders.some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.bottom > view.top && rect.top < view.bottom;
        }),
      );
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };
    schedule();
    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [watchCount, hideCount, container, threshold, watchRef, hideRef]);
  const computed = passed && !blocked;
  const visible = !dismissed && (openProp ?? (computed || focused));
  const visibleRef = useLatestRef(onVisibleChange);
  const lastVisible = React.useRef(visible);
  React.useEffect(() => {
    if (lastVisible.current === visible) return;
    lastVisible.current = visible;
    visibleRef.current?.(visible);
  }, [visible, visibleRef]);
  const offscreen = side === "bottom" ? "110%" : "-110%";
  const floating = variant === "floating";
  return (
    <div
      ref={ref}
      data-state={visible ? "visible" : "hidden"}
      data-side={side}
      data-variant={variant}
      {...props}
      className={cn(
        blockReset,
        "pointer-events-none inset-x-0 z-40 flex justify-center",
        strategy === "fixed" ? "fixed" : "absolute",
        side === "bottom" ? "bottom-0" : "top-0",
        floating && (side === "bottom" ? "pb-[max(1rem,env(safe-area-inset-bottom))]" : "pt-4"),
        floating && "px-4",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {visible ? (
          <motion.div
            key="bar"
            role="region"
            aria-label={label}
            initial={reduced ? { opacity: 0 } : { y: offscreen, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { y: offscreen, opacity: 0 }}
            transition={reduced ? { duration: durations.fast } : springs.smooth}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
            }}
            className={cn(
              blockReset,
              "pointer-events-auto relative flex w-full items-center gap-3 overflow-hidden text-pui-foreground",
              floating
                ? "w-auto max-w-2xl rounded-pui-full border border-pui-border bg-pui-surface/90 py-2 ps-4 pe-2 shadow-pui-lg backdrop-blur-md"
                : cn(
                    "bg-pui-surface/92 px-4 py-3 shadow-pui-md backdrop-blur-md",
                    side === "bottom" ? "border-t border-pui-border pb-[max(0.75rem,env(safe-area-inset-bottom))]" : "border-b border-pui-border",
                  ),
              barClassName,
            )}
            data-pui-sticky-cta=""
          >
            {progress ? <ProgressLine container={container} side={side} /> : null}
            <div className={cn(blockReset, "flex min-w-0 flex-1 items-center gap-3", !floating && "mx-auto max-w-5xl")}>{children}</div>
            {dismissible ? (
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => {
                  setDismissed(true);
                  setFocused(false);
                  onDismiss?.();
                }}
                className={cn(
                  controlReset,
                  focusRing,
                  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-pui-full text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted hover:text-pui-foreground",
                )}
              >
                <XIcon className={cn("size-4")} />
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
