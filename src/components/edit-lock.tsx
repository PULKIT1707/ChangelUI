"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckIcon, EyeIcon, LockIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface EditLockHolder {
  name: string;
  /** When they started editing. */
  since: Date | number;
  /** Their last keystroke or pointer activity. Default: `since`. */
  lastActiveAt?: Date | number;
}

export interface EditLockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Who holds the record. */
  holder: EditLockHolder;
  /** Idle time after which Take over unlocks. Default 300000 (5 min). */
  idleAfterMs?: number;
  /** Fires once when Request access is pressed; the button then shows "Request sent". */
  onRequest?: () => void;
  /** Shows a View read-only button when set. */
  onViewReadOnly?: () => void;
  /** Fires after the take-over is confirmed. */
  onTakeOver?: () => void;
  /** Whether a request is already pending (e.g. restored from the server). */
  requested?: boolean;
}

const btn =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-pui-md px-3 text-xs font-medium transition-[background-color,opacity] disabled:cursor-not-allowed disabled:opacity-50";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}

function minutesText(ms: number): string {
  const m = Math.max(0, Math.floor(ms / 60000));
  if (m < 1) return "under a minute";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min`;
}

/**
 * A soft lock banner for shared records: it says who is editing and for how long, lets you open
 * the record read-only or ask for access, and unlocks Take over (with a confirm step) once the
 * holder has been idle long enough, so nobody silently overwrites someone else's work.
 */
export const EditLock = React.forwardRef<HTMLDivElement, EditLockProps>(function EditLock(
  { holder, idleAfterMs = 300000, onRequest, onViewReadOnly, onTakeOver, requested: requestedProp, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const now = useMinuteClock();
  const [requestedLocal, setRequested] = React.useState(false);
  const requested = requestedProp ?? requestedLocal;
  const [confirming, setConfirming] = React.useState(false);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  const takeRef = React.useRef<HTMLButtonElement>(null);
  const restoreFocus = React.useRef(false);
  React.useEffect(() => {
    if (confirming) confirmRef.current?.focus();
    else if (restoreFocus.current) takeRef.current?.focus();
    restoreFocus.current = false;
  }, [confirming]);

  const since = +holder.since;
  const lastActive = +(holder.lastActiveAt ?? holder.since);
  const idleMs = now === null ? 0 : now - lastActive;
  const idle = now !== null && idleMs >= idleAfterMs;
  const first = holder.name.split(/\s+/)[0] ?? holder.name;
  const t = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={`${id}-title`}
      {...props}
      data-state={idle ? "idle" : "active"}
      className={cn(
        blockReset,
        "w-full max-w-xl overflow-hidden rounded-pui-lg border border-pui-warning/35 bg-pui-warning/8 text-sm text-pui-foreground",
        className,
      )}
    >
      <div className={cn(blockReset, "flex flex-wrap items-center gap-3 px-3 py-2.5")}>
        <span aria-hidden="true" className={cn(blockReset, "relative shrink-0")}>
          <span
            className={cn(
              blockReset,
              "grid size-8 place-items-center rounded-full bg-pui-surface text-[11px] font-semibold text-pui-foreground shadow-pui-sm ring-1 ring-pui-border",
            )}
          >
            {initials(holder.name)}
          </span>
          <span
            className={cn(
              blockReset,
              "absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-pui-surface",
              idle ? "bg-pui-muted-foreground" : "bg-pui-success",
            )}
          />
          {!idle && !reduced ? (
            <motion.span
              className={cn(blockReset, "absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-pui-success")}
              animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
          ) : null}
        </span>
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
          <span id={`${id}-title`} className={cn(blockReset, "flex items-center gap-1.5 font-medium")}>
            <LockIcon aria-hidden="true" className="size-3.5 text-pui-warning-text" />
            {`${holder.name} is editing`}
          </span>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
            {now === null
              ? "Changes you make now could overwrite theirs."
              : idle
                ? `Idle for ${minutesText(idleMs)} · editing for ${minutesText(now - since)}`
                : `Active now · editing for ${minutesText(now - since)}`}
          </span>
        </div>
        <div className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
          {onViewReadOnly ? (
            <button
              type="button"
              onClick={onViewReadOnly}
              className={cn(controlReset, focusRing, btn, "text-pui-foreground hover:bg-pui-foreground/8")}
            >
              <EyeIcon aria-hidden="true" className="size-3.5" />
              View read-only
            </button>
          ) : null}
          <button
            type="button"
            aria-disabled={requested || undefined}
            onClick={() => {
              if (requested) return;
              setRequested(true);
              onRequest?.();
            }}
            className={cn(
              controlReset,
              focusRing,
              btn,
              "border border-pui-border bg-pui-surface",
              requested ? "cursor-default text-pui-muted-foreground" : "hover:bg-pui-muted",
            )}
          >
            {requested ? <CheckIcon aria-hidden="true" className="size-3.5 text-pui-success-text" /> : null}
            {requested ? `Asked ${first}` : "Request access"}
          </button>
          <button
            ref={takeRef}
            type="button"
            disabled={!idle}
            aria-expanded={confirming}
            aria-controls={`${id}-confirm`}
            aria-describedby={idle ? undefined : `${id}-why`}
            onClick={() => setConfirming(true)}
            className={cn(controlReset, focusRing, btn, "bg-pui-primary text-pui-primary-foreground hover:opacity-90")}
          >
            Take over
          </button>
        </div>
      </div>
      {!idle ? (
        <span id={`${id}-why`} className={cn(blockReset, "sr-only")}>
          Available after {minutesText(idleAfterMs)} without activity from {first}.
        </span>
      ) : null}
      <AnimatePresence initial={false}>
        {confirming ? (
          <motion.div
            key="confirm"
            id={`${id}-confirm`}
            role="group"
            aria-label="Confirm take over"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={t}
            onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
              if (e.key !== "Escape") return;
              e.stopPropagation();
              restoreFocus.current = true;
              setConfirming(false);
            }}
            className={cn(blockReset, "overflow-hidden")}
          >
            <div className={cn(blockReset, "flex flex-wrap items-center gap-2 border-t border-pui-warning/30 bg-pui-surface/70 px-3 py-2.5")}>
              <p className={cn(blockReset, "min-w-0 flex-1 text-xs text-pui-foreground")}>
                {first} will be switched to read-only. Their unsaved changes are kept as a draft they can restore.
              </p>
              <button
                type="button"
                onClick={() => {
                  restoreFocus.current = true;
                  setConfirming(false);
                }}
                className={cn(controlReset, focusRing, btn, "hover:bg-pui-muted")}
              >
                Cancel
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={() => {
                  setConfirming(false);
                  onTakeOver?.();
                }}
                className={cn(controlReset, focusRing, btn, "bg-pui-warning text-pui-warning-foreground hover:opacity-90")}
              >
                Take over editing
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
