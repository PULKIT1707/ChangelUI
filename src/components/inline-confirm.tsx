"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { Size, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
export interface InlineConfirmProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The trigger's label, e.g. "Delete". */
  children: React.ReactNode;
  /** Runs on confirm. May return a promise; the button shows pendingLabel until it settles. */
  onConfirm?: () => void | Promise<void>;
  /** Called when the user backs out (Cancel, Escape or the timeout). */
  onCancel?: () => void;
  /** Question shown in place of the trigger. Default "Are you sure?". */
  prompt?: React.ReactNode;
  /** Default: the trigger's label when it is a string, else "Confirm". */
  confirmLabel?: React.ReactNode;
  /** Default "Cancel". */
  cancelLabel?: string;
  /** Shown while onConfirm is pending. Default "Working…". */
  pendingLabel?: string;
  /** Milliseconds before the prompt collapses by itself; 0 keeps it open. Default 5000. */
  timeout?: number;
  /** Default "danger". */
  tone?: Tone;
  /** Default "sm". */
  size?: Size;
  /** Optional icon before the trigger label. */
  icon?: React.ReactNode;
  disabled?: boolean;
}
type Phase = "idle" | "confirming" | "pending";
/**
 * A button that expands in place into "Are you sure? Cancel / Delete" for small destructive
 * actions: no modal, focus moves to Cancel, Escape backs out, and a thin bar shows when the prompt
 * will collapse on its own (paused while the pointer is over it; focus returns to the trigger).
 */
export const InlineConfirm = React.forwardRef<HTMLDivElement, InlineConfirmProps>(function InlineConfirm(
  { children, onConfirm, onCancel, prompt = "Are you sure?", confirmLabel, cancelLabel = "Cancel", pendingLabel = "Working…", timeout = 5000, tone = "danger", size = "sm", icon, disabled = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [hold, setHold] = React.useState(false);
  const [cycle, setCycle] = React.useState(0);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const cancelBtn = React.useRef<HTMLButtonElement>(null);
  const returnFocus = React.useRef(false);
  const focusInside = React.useRef(false);
  const back = React.useCallback(
    (focus: boolean) => {
      returnFocus.current = focus;
      setPhase("idle");
      onCancel?.();
    },
    [onCancel],
  );
  React.useEffect(() => {
    if (phase === "confirming") cancelBtn.current?.focus();
    if (phase === "idle" && returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
  }, [phase]);
  React.useEffect(() => {
    if (phase !== "confirming" || !timeout || hold) return;
    const t = setTimeout(() => back(focusInside.current), timeout);
    return () => clearTimeout(t);
  }, [phase, timeout, hold, back, cycle]);
  const confirm = async () => {
    setPhase("pending");
    try {
      await onConfirm?.();
    } finally {
      returnFocus.current = true;
      setPhase("idle");
    }
  };
  const onEscape = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && phase === "confirming") {
      event.stopPropagation();
      back(true);
    }
  };
  const label = confirmLabel ?? (typeof children === "string" ? children : "Confirm");
  const fade = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };
  const open = phase !== "idle";
  return (
    <div
      ref={ref}
      {...props}
      data-state={phase}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => {
        setHold(false);
        setCycle((c) => c + 1);
      }}
      onFocus={() => {
        focusInside.current = true;
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) focusInside.current = false;
      }}
      className={cn(blockReset, "relative inline-flex align-middle", className)}
    >
      <motion.div layout={!reduced} transition={fade} className={cn(blockReset, "relative inline-flex items-center overflow-hidden rounded-pui-md", open && "border border-pui-border bg-pui-surface p-0.5 pl-2.5 shadow-pui-sm")}>
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.div key="ask" role="group" aria-labelledby={`${id}-q`} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={fade} className={cn(blockReset, "flex items-center gap-1.5 whitespace-nowrap")}>
              <span id={`${id}-q`} className={cn(blockReset, "pr-1 text-sm text-pui-foreground")}>
                {prompt}
              </span>
              <Button ref={cancelBtn} type="button" size={size} variant="ghost" tone="neutral" disabled={phase === "pending"} onKeyDown={onEscape} onClick={() => back(true)}>
                {cancelLabel}
              </Button>
              <Button type="button" size={size} tone={tone} loading={phase === "pending"} loadingText={pendingLabel} onKeyDown={onEscape} onClick={() => void confirm()}>
                {label}
              </Button>
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={fade} className={cn(blockReset, "flex")}>
              <Button ref={trigger} type="button" size={size} variant="outline" tone={tone} disabled={disabled} leadingIcon={icon} onClick={() => setPhase("confirming")}>
                {children}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        {phase === "confirming" && timeout > 0 ? (
          <motion.span
            key={`${cycle}-${hold}`}
            aria-hidden="true"
            data-countdown=""
            initial={{ scaleX: 1 }}
            animate={{ scaleX: hold || reduced ? 1 : 0, opacity: hold ? 0.35 : 1 }}
            transition={hold || reduced ? { duration: 0 } : { duration: timeout / 1000, ease: "linear" }}
            className={cn(blockReset, "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-pui-danger/60")}
          />
        ) : null}
      </motion.div>
    </div>
  );
});
