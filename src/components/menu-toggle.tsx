"use client";
import { motion, type Transition } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type MenuToggleVariant = "cross" | "arrow" | "minus" | "squeeze";

export interface MenuToggleProps extends Omit<MotionSafeHTMLProps<HTMLButtonElement>, "onChange"> {
  open?: boolean;
  /** Default false. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shape the three lines morph into when open. Default "cross". */
  variant?: MenuToggleVariant;
  /** Default "md" (36px); "lg" is a 44px touch target. */
  size?: "sm" | "md" | "lg";
  /** Accessible name. Default "Menu"; the open state is announced through aria-expanded. */
  label?: string;
  /** id of the menu or drawer this button controls. */
  controls?: string;
  /** Show the label as visible text next to the icon. Default false. */
  showLabel?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

const BOX: Record<NonNullable<MenuToggleProps["size"]>, string> = { sm: "h-8 min-w-8", md: "h-9 min-w-9", lg: "h-11 min-w-11" };

type Line = { x1: number; y1: number; x2: number; y2: number; opacity?: number };
/** Lines in a 24x24 box: top, middle, bottom. */
const CLOSED: [Line, Line, Line] = [
  { x1: 4, y1: 7, x2: 20, y2: 7 },
  { x1: 4, y1: 12, x2: 20, y2: 12 },
  { x1: 4, y1: 17, x2: 20, y2: 17 },
];
const OPEN: Record<MenuToggleVariant, [Line, Line, Line]> = {
  cross: [
    { x1: 6, y1: 6, x2: 18, y2: 18 },
    { x1: 12, y1: 12, x2: 12, y2: 12, opacity: 0 },
    { x1: 6, y1: 18, x2: 18, y2: 6 },
  ],
  arrow: [
    { x1: 5, y1: 12, x2: 11, y2: 6 },
    { x1: 5, y1: 12, x2: 19, y2: 12 },
    { x1: 5, y1: 12, x2: 11, y2: 18 },
  ],
  minus: [
    { x1: 4, y1: 12, x2: 20, y2: 12, opacity: 0 },
    { x1: 4, y1: 12, x2: 20, y2: 12 },
    { x1: 4, y1: 12, x2: 20, y2: 12, opacity: 0 },
  ],
  squeeze: [
    { x1: 8, y1: 10, x2: 16, y2: 10 },
    { x1: 6, y1: 12, x2: 18, y2: 12, opacity: 0 },
    { x1: 8, y1: 14, x2: 16, y2: 14 },
  ],
};

/**
 * Hamburger button whose three lines morph into a close cross, back arrow, minus or squeeze when its
 * menu opens, with aria-expanded and aria-controls wired for the menu it toggles.
 */
export const MenuToggle = React.forwardRef<HTMLButtonElement, MenuToggleProps>(function MenuToggle(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    variant = "cross",
    size = "md",
    label = "Menu",
    controls,
    showLabel = false,
    disabled = false,
    type = "button",
    className,
    onClick,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "MenuToggle" });
  const lines = open ? OPEN[variant] : CLOSED;
  const transition: Transition = reduced ? { duration: 0 } : springs.snappy;
  return (
    <motion.button
      ref={ref}
      type={type}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={showLabel ? undefined : label}
      disabled={disabled}
      {...props}
      data-state={open ? "open" : "closed"}
      data-variant={variant}
      whileTap={reduced || disabled ? undefined : { scale: 0.92 }}
      transition={springs.press}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      className={cn(
        controlReset,
        focusRing,
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-pui-md text-pui-foreground transition-colors hover:bg-pui-muted disabled:pointer-events-none disabled:opacity-50",
        BOX[size],
        showLabel && "px-2.5 text-sm font-medium",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={cn(blockReset, "shrink-0 overflow-visible", size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5")}
      >
        {lines.map((l, i) => (
          <motion.line
            key={i}
            initial={false}
            animate={{ x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, opacity: l.opacity ?? 1 }}
            transition={transition}
          />
        ))}
      </svg>
      {showLabel ? <span className={cn(blockReset, "leading-none")}>{label}</span> : null}
    </motion.button>
  );
});
