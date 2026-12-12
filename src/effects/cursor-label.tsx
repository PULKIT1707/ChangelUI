"use client";
import { motion, useMotionValue, useSpring } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface CursorLabelProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /**
   * Label shown anywhere in the region. Children marked with `data-cursor-label="Play"` show their
   * own text instead. Pass null to show a label only over marked children. Default "View".
   */
  label?: string | null;
  /** Hide the native cursor while the label shows and center the label on the pointer. Default false. */
  hideCursor?: boolean;
  /** Extra classes for the label pill. */
  labelClassName?: string;
}
const FOLLOW = { stiffness: 520, damping: 40, mass: 0.5 } as const;
/**
 * A small pill that follows the pointer inside a region and names what a click does there: View,
 * Play, Drag. Children opt in with `data-cursor-label`. Only mouse and pen pointers show it; the
 * pill is decorative (aria-hidden), so give the children their own accessible names.
 */
export const CursorLabel = React.forwardRef<HTMLDivElement, CursorLabelProps>(function CursorLabel(
  { label = "View", hideCursor = false, labelClassName, className, children, onPointerMove, onPointerLeave, onPointerDown, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);
  const [text, setText] = React.useState<string | null>(null);
  const update = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setText(null);
      return;
    }
    const root = e.currentTarget;
    const box = root.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    const marked = (e.target as Element | null)?.closest?.("[data-cursor-label]");
    const next = marked && root.contains(marked) ? marked.getAttribute("data-cursor-label") || label : label;
    if (next !== text) {
      // Jump to the pointer when the pill appears, so it does not fly in from the last spot.
      if (text === null) {
        sx.jump(px);
        sy.jump(py);
      }
      setText(next);
    }
    x.set(px);
    y.set(py);
  };
  const visible = text !== null;
  return (
    <div
      ref={ref}
      data-state={visible ? "active" : "idle"}
      {...props}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        update(e);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        update(e);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setText(null);
      }}
      className={cn(blockReset, "relative", hideCursor && visible && "cursor-none [&_*]:cursor-none", className)}
    >
      {children}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ opacity: visible ? 1 : 0, scale: visible || reduced ? 1 : 0.6 }}
        transition={reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out }}
        style={{ x: reduced ? x : sx, y: reduced ? y : sy }}
        className={cn("pointer-events-none absolute top-0 left-0 z-10 select-none", hideCursor ? "" : "pl-4 pt-4")}
      >
        <span
          className={cn(
            "block whitespace-nowrap rounded-full bg-pui-foreground px-3 py-1.5 text-xs font-semibold text-pui-background shadow-pui-lg",
            hideCursor && "-translate-x-1/2 -translate-y-1/2",
            labelClassName,
          )}
        >
          {text ?? label ?? ""}
        </span>
      </motion.span>
    </div>
  );
});
