"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useScrollDirection } from "../hooks/use-scroll-direction";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ExtendedFabPlacement = "inline" | "bottom-right" | "bottom-left" | "bottom-center";

export interface ExtendedFabProps extends Omit<MotionSafeHTMLProps<HTMLButtonElement>, "type"> {
  icon: React.ReactNode;
  /** Visible while extended; always the accessible name. */
  label: string;
  /** Forces the state; leave undefined to follow scrolling. */
  extended?: boolean;
  /** Collapse to the icon while scrolling down, expand on scroll up or at the top. Default true. */
  collapseOnScroll?: boolean;
  /** Scroll box to watch. Default: the window. */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /** "inline" keeps it in the flow; the others fix it to a corner. Default "bottom-right". */
  placement?: ExtendedFabPlacement;
  /** Badge count on the icon, e.g. unread drafts. Hidden at 0. */
  badge?: number;
  /** Default "primary". */
  tone?: "primary" | "surface";
}

const placements: Record<ExtendedFabPlacement, string> = {
  inline: "",
  "bottom-right": "fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 z-30",
  "bottom-left": "fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-6 z-30",
  "bottom-center": "fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2",
};

/**
 * Floating action button with a label that tucks away while you scroll down to read and slides
 * back on scroll up, so the main action stays one tap away without covering content. The label is
 * always the accessible name, focus re-extends it, and a badge can carry a count.
 */
export const ExtendedFab = React.forwardRef<HTMLButtonElement, ExtendedFabProps>(function ExtendedFab(
  {
    icon,
    label,
    extended: extendedProp,
    collapseOnScroll = true,
    scrollContainer,
    placement = "bottom-right",
    badge,
    tone = "primary",
    className,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const direction = useScrollDirection({ container: scrollContainer, enabled: collapseOnScroll && extendedProp === undefined, threshold: 12 });
  const [focused, setFocused] = React.useState(false);
  const extended = extendedProp ?? (!collapseOnScroll || direction !== "down" || focused);
  const count = badge && badge > 0 ? (badge > 99 ? "99+" : String(badge)) : null;

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={count ? `${label}, ${badge}` : label}
      data-extended={extended ? "" : undefined}
      layout={!reduced}
      transition={springs.layout}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      whileTap={reduced ? undefined : { scale: 0.96 }}
      {...props}
      style={{ borderRadius: 16, ...props.style }}
      className={cn(
        controlReset,
        focusRing,
        "inline-flex h-14 min-w-14 cursor-pointer items-center justify-center gap-0 overflow-hidden px-4 text-sm font-semibold shadow-pui-lg",
        tone === "primary" ? "bg-pui-primary text-pui-primary-foreground" : "border border-pui-border bg-pui-surface text-pui-surface-foreground",
        placements[placement],
        className,
      )}
    >
      <motion.span layout={!reduced ? "position" : false} aria-hidden="true" className="relative inline-flex size-6 shrink-0 items-center justify-center [&>svg]:size-6">
        {icon}
        {count ? (
          <span className={cn("absolute -right-2 -top-1.5 min-w-4 rounded-pui-full bg-pui-danger px-1 text-center text-[10px] font-bold leading-4 text-pui-danger-foreground ring-2", tone === "primary" ? "ring-pui-primary" : "ring-pui-surface")}>
            {count}
          </span>
        ) : null}
      </motion.span>
      <AnimatePresence initial={false}>
        {extended ? (
          <motion.span
            key="label"
            aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { opacity: 0, width: 0, marginLeft: 0 }}
            animate={reduced ? { opacity: 1, marginLeft: 12 } : { opacity: 1, width: "auto", marginLeft: 12 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, width: 0, marginLeft: 0 }}
            transition={reduced ? { duration: 0 } : springs.layout}
            className="overflow-hidden whitespace-nowrap pr-1"
          >
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
});
