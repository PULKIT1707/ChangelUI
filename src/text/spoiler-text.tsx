"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { composeEventHandlers } from "../lib/compose";
import { durations, easings } from "../lib/motion";
import { blockReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SpoilerTextProps extends MotionSafeHTMLProps<HTMLElement> {
  children: React.ReactNode;
  /** Controlled revealed state. */
  revealed?: boolean;
  /** Default false. */
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Clicking revealed text hides it again. Default false. */
  toggleable?: boolean;
  /** Accessible name while hidden. Default "Spoiler, press to reveal". */
  revealLabel?: string;
  /** Blur radius in px while hidden (2..16). Default 6. */
  blur?: number;
  /** Seconds for the reveal. Default 0.45. */
  duration?: number;
}

/**
 * Inline spoiler: the text sits under a shimmering noise veil and blur until the reader clicks it
 * (or presses Enter/Space), then dissolves into view. Screen readers hear only the label until then.
 */
export const SpoilerText = React.forwardRef<HTMLElement, SpoilerTextProps>(function SpoilerText(
  {
    children,
    revealed: revealedProp,
    defaultRevealed = false,
    onRevealedChange,
    toggleable = false,
    revealLabel = "Spoiler, press to reveal",
    blur = 6,
    duration = 0.45,
    className,
    onClick,
    onKeyDown,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [revealed, setRevealed] = useControllableState({
    value: revealedProp,
    defaultValue: defaultRevealed,
    onChange: onRevealedChange,
    name: "revealed",
  });
  const interactive = !revealed || toggleable;
  const toggle = () => {
    if (!revealed) setRevealed(true);
    else if (toggleable) setRevealed(false);
  };
  const radius = Math.min(Math.max(blur, 2), 16);
  const transition = reduced ? { duration: 0 } : { duration, ease: easings.out };

  return (
    <span
      ref={ref}
      data-state={revealed ? "revealed" : "hidden"}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={revealed ? undefined : revealLabel}
      aria-pressed={toggleable ? revealed : undefined}
      {...props}
      onClick={composeEventHandlers(onClick, () => {
        if (interactive) toggle();
      })}
      onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLElement>) => {
        if (!interactive) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      })}
      className={cn(
        blockReset,
        "relative inline rounded-pui-sm box-decoration-clone",
        interactive && "cursor-pointer",
        interactive && focusRing,
        !revealed && "select-none bg-pui-muted",
        className,
      )}
    >
      <motion.span
        aria-hidden={revealed ? undefined : true}
        initial={false}
        animate={{ filter: revealed ? "blur(0px)" : `blur(${radius}px)`, opacity: revealed ? 1 : 0.55 }}
        transition={transition}
        className={cn(blockReset, "inline")}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          revealed
            ? { opacity: 0, scale: 1.08 }
            : reduced
              ? { opacity: 0.7, scale: 1 }
              : { opacity: 0.7, scale: 1, backgroundPosition: ["0px 0px, 2px 1px", "6px 3px, -4px 5px"] }
        }
        transition={
          revealed || reduced
            ? { duration: reduced ? 0 : durations.slow }
            : {
                opacity: { duration: durations.base },
                scale: { duration: durations.base },
                backgroundPosition: { duration: 0.6, repeat: Infinity, ease: "linear", repeatType: "mirror" },
              }
        }
        className={cn(
          blockReset,
          "pointer-events-none absolute inset-0 rounded-pui-sm text-pui-foreground",
          "bg-[radial-gradient(currentColor_0.7px,transparent_1.1px),radial-gradient(currentColor_0.5px,transparent_0.9px)]",
          "bg-[length:4px_4px,3px_5px]",
        )}
      />
    </span>
  );
});
