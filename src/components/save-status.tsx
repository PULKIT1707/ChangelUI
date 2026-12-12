"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CircleCheckIcon, CircleXIcon, ClockIcon, RotateCcwIcon } from "../lib/icons";
import { easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { RelativeTime } from "./relative-time";

export type SaveState = "idle" | "dirty" | "saving" | "saved" | "offline" | "error";

export interface SaveStatusProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Where the save is. */
  state: SaveState;
  /** When the last save finished; "saved" then reads "Saved 2 minutes ago". */
  savedAt?: Date | string | number;
  /** Shown under the error state as the tooltip and to screen readers. */
  error?: string;
  /** Shows a Retry button in the error and offline states. */
  onRetry?: () => void;
  /** Number of edits waiting (offline queue, unsaved changes). */
  pending?: number;
  /** Default "md". */
  size?: "sm" | "md";
  /** Override any label. */
  labels?: Partial<Record<SaveState | "retry", string>>;
}

const defaults: Record<SaveState | "retry", string> = {
  idle: "All changes saved",
  dirty: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved",
  offline: "Offline · kept on this device",
  error: "Couldn't save",
  retry: "Retry",
};

const tones: Record<SaveState, Tone> = {
  idle: "neutral",
  dirty: "warning",
  saving: "neutral",
  saved: "success",
  offline: "warning",
  error: "danger",
};

const sizes = {
  sm: "h-7 gap-1.5 ps-2 pe-2.5 text-xs",
  md: "h-8 gap-2 ps-2.5 pe-3 text-sm",
} as const;

function Glyph({ state }: { state: SaveState }) {
  const cls = "size-4 shrink-0";
  if (state === "saving")
    return (
      <span aria-hidden="true" className={cn(cls, "relative inline-block")}>
        <span className="absolute inset-0.5 rounded-full border-2 border-current/25" />
        <span className="absolute inset-0.5 animate-spin rounded-full border-2 border-transparent border-t-current motion-reduce:[animation-duration:1.5s]" />
      </span>
    );
  if (state === "saved" || state === "idle") return <CircleCheckIcon aria-hidden="true" className={cls} />;
  if (state === "error") return <CircleXIcon aria-hidden="true" className={cls} />;
  if (state === "offline")
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={cls}>
        <path d="M2 8.8a15 15 0 0 1 4.2-2.6M10 5.1A15 15 0 0 1 22 8.8M5 12.9a10 10 0 0 1 5.2-2.8M16.9 11.3A10 10 0 0 1 19 12.9M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M2 2l20 20" />
      </svg>
    );
  return <ClockIcon aria-hidden="true" className={cls} />;
}

/**
 * Autosave indicator: a pill that morphs between Unsaved, Saving, Saved with a live "2 minutes
 * ago", Offline with the queued count, and Couldn't save with Retry. Changes are announced politely.
 */
export const SaveStatus = React.forwardRef<HTMLDivElement, SaveStatusProps>(function SaveStatus(
  { state, savedAt, error, onRetry, pending, size = "md", labels, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaults, ...labels };
  const tone = tones[state];
  const showRetry = !!onRetry && (state === "error" || state === "offline");
  const queued = pending && pending > 0 && (state === "offline" || state === "dirty") ? pending : 0;
  const message = (
    <>
      {text[state]}
      {state === "saved" && savedAt !== undefined ? (
        <>
          {" "}
          <RelativeTime date={savedAt} animate={false} showTitle={false} className="text-current/75" />
        </>
      ) : null}
      {queued ? <span className="text-current/75"> ({queued})</span> : null}
    </>
  );
  return (
    <motion.div
      ref={ref}
      layout={!reduced}
      transition={springs.layout}
      data-state={state}
      data-tone={tone}
      data-size={size}
      {...props}
      className={cn(
        blockReset,
        "inline-flex max-w-full items-center whitespace-nowrap rounded-pui-full border font-medium transition-colors duration-(--pui-duration-base)",
        state === "idle" || state === "saving"
          ? "border-pui-border bg-pui-surface text-pui-muted-foreground"
          : "border-(--pui-tone)/30 bg-(--pui-tone)/10 text-(--pui-tone-text)",
        sizes[size],
        toneClasses[tone],
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={state}
          layout={reduced ? false : "position"}
          className="inline-flex min-w-0 items-center gap-[inherit]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.9 }}
          transition={{ duration: reduced ? 0.12 : 0.2, ease: easings.out }}
        >
          <Glyph state={state} />
          <span className="truncate" title={state === "error" ? error : undefined}>
            {message}
          </span>
        </motion.span>
      </AnimatePresence>
      {/* Stays mounted so every change is announced, including the error reason. */}
      <span role="status" aria-live="polite" className="sr-only">
        {state === "idle" ? "" : text[state]}
        {state === "error" && error ? `: ${error}` : ""}
        {queued ? `, ${queued} pending` : ""}
      </span>
      {showRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={cn(
            blockReset,
            "-me-1.5 ms-0.5 inline-flex items-center gap-1 rounded-pui-full px-2 py-0.5 text-xs font-semibold underline-offset-2 hover:bg-(--pui-tone)/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-pui-ring",
          )}
        >
          <RotateCcwIcon aria-hidden="true" className="size-3.5" />
          {text.retry}
        </button>
      ) : null}
    </motion.div>
  );
});
