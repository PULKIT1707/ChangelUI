"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { FileIcon, RotateCcwIcon, RotateCwIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { useControllableState } from "../hooks/use-controllable-state";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";

export interface CheckpointFile {
  path: string;
  /** Lines added since the checkpoint. */
  added?: number;
  /** Lines removed since the checkpoint. */
  removed?: number;
}

export interface CheckpointChanges {
  /** Chat turns after the checkpoint that a restore removes. */
  messages?: number;
  /** Files changed after the checkpoint that a restore reverts. */
  files?: readonly CheckpointFile[];
}

export interface CheckpointProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Default "Checkpoint". */
  label?: React.ReactNode;
  /** When the checkpoint was made. Shown as a short time. */
  at?: Date | number | string;
  /** What restoring would undo. Shown in the confirm step. */
  changes?: CheckpointChanges;
  /** Called after the user confirms the restore. */
  onRestore?: () => void;
  /** Called from the redo pill after a restore. */
  onRedo?: () => void;
  /** Controlled restored state. */
  restored?: boolean;
  defaultRestored?: boolean;
  onRestoredChange?: (restored: boolean) => void;
  /** Disables restoring, e.g. while the agent is still running. */
  disabled?: boolean;
  /** Default "Restore". */
  restoreLabel?: string;
  /** Default "Redo". */
  redoLabel?: string;
  /** Formats `at`. Default: hour and minute in the user's locale. */
  formatTime?: (date: Date) => string;
}

const defaultFormat = (date: Date) => date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function FlagGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn(blockReset, className)}>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </svg>
  );
}

/** Sums the line counts of a checkpoint's files. */
export function summarizeCheckpoint(changes: CheckpointChanges | undefined): { messages: number; files: number; added: number; removed: number } {
  const files = changes?.files ?? [];
  return {
    messages: changes?.messages ?? 0,
    files: files.length,
    added: files.reduce((sum, f) => sum + (f.added ?? 0), 0),
    removed: files.reduce((sum, f) => sum + (f.removed ?? 0), 0),
  };
}

/**
 * A restore point between chat turns of an AI agent. "Restore" opens an inline preview of
 * exactly what goes away (messages, files and +/- lines) with a confirm step, and after
 * restoring the marker turns into a Redo pill so the jump back is reversible.
 */
export const Checkpoint = React.forwardRef<HTMLDivElement, CheckpointProps>(function Checkpoint(
  {
    label = "Checkpoint",
    at,
    changes,
    onRestore,
    onRedo,
    restored: restoredProp,
    defaultRestored = false,
    onRestoredChange,
    disabled = false,
    restoreLabel = "Restore",
    redoLabel = "Redo",
    formatTime = defaultFormat,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [restored, setRestored] = useControllableState({ value: restoredProp, defaultValue: defaultRestored, onChange: onRestoredChange });
  const [confirming, setConfirming] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  const redoRef = React.useRef<HTMLButtonElement>(null);
  const focusAfter = React.useRef<"confirm" | "trigger" | "redo" | null>(null);

  React.useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    const el = target === "confirm" ? confirmRef.current : target === "redo" ? redoRef.current : triggerRef.current;
    el?.focus({ preventScroll: true });
  }, [confirming, restored]);

  const time = at != null ? formatTime(new Date(at)) : null;
  const sum = summarizeCheckpoint(changes);
  const files = changes?.files ?? [];
  const parts = [sum.messages ? plural(sum.messages, "message") : null, sum.files ? `changes to ${plural(sum.files, "file")}` : null].filter(Boolean);
  const undoes = parts.length ? `Removes ${parts.join(" and ")} made after this point.` : "Nothing has changed since this point.";

  const open = () => {
    focusAfter.current = "confirm";
    setConfirming(true);
  };
  const cancel = () => {
    focusAfter.current = "trigger";
    setConfirming(false);
  };
  const confirm = () => {
    focusAfter.current = "redo";
    setConfirming(false);
    setRestored(true);
    onRestore?.();
  };
  const redo = () => {
    focusAfter.current = "trigger";
    setRestored(false);
    onRedo?.();
  };

  const pillTransition = reduced ? { duration: 0 } : springs.snappy;

  return (
    <div ref={ref} role="group" aria-labelledby={`${id}-l`} data-state={restored ? "restored" : confirming ? "confirming" : "idle"} {...props} className={cn(blockReset, "w-full text-sm", className)}>
      <div className={cn(blockReset, "flex items-center gap-3")}>
        <span aria-hidden="true" className={cn(blockReset, "h-px flex-1 border-t border-dashed border-pui-border")} />
        <span
          className={cn(
            blockReset,
            "inline-flex max-w-full shrink-0 items-center gap-2 rounded-pui-full border py-1 pr-1 pl-2.5 text-xs transition-colors",
            restored ? "border-pui-primary/40 bg-pui-primary/10" : "border-pui-border bg-pui-surface",
          )}
        >
          <FlagGlyph className={cn("size-3.5 shrink-0", restored ? "text-pui-primary-text" : "text-pui-muted-foreground")} />
          <span id={`${id}-l`} className={cn(blockReset, "truncate font-medium text-pui-foreground")}>
            {restored ? <>Restored to {label}</> : label}
          </span>
          {time ? <span className={cn(blockReset, "shrink-0 text-pui-muted-foreground tabular-nums")}>{time}</span> : null}
          <AnimatePresence mode="popLayout" initial={false}>
            {restored ? (
              <motion.button
                key="redo"
                ref={redoRef}
                type="button"
                onClick={redo}
                initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8, transition: { duration: durations.fast } }}
                transition={pillTransition}
                className={cn(
                  controlReset,
                  focusRing,
                  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-pui-full bg-pui-primary px-2.5 font-medium text-pui-primary-foreground transition-opacity hover:opacity-90",
                )}
              >
                <RotateCwIcon className="size-3" aria-hidden="true" />
                {redoLabel}
              </motion.button>
            ) : (
              <motion.button
                key="restore"
                ref={triggerRef}
                type="button"
                disabled={disabled}
                aria-expanded={confirming}
                aria-controls={`${id}-p`}
                onClick={() => (confirming ? cancel() : open())}
                initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.8, transition: { duration: durations.fast } }}
                transition={pillTransition}
                className={cn(
                  controlReset,
                  focusRing,
                  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-pui-full px-2.5 font-medium text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-50",
                  confirming && "bg-pui-muted text-pui-foreground",
                )}
              >
                <RotateCcwIcon className="size-3" aria-hidden="true" />
                {restoreLabel}
              </motion.button>
            )}
          </AnimatePresence>
        </span>
        <span aria-hidden="true" className={cn(blockReset, "h-px flex-1 border-t border-dashed border-pui-border")} />
      </div>

      <motion.div
        id={`${id}-p`}
        initial={false}
        animate={confirming ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={reduced ? { duration: 0 } : { height: springs.smooth, opacity: { duration: durations.base, ease: easings.out } }}
        className={cn(blockReset, "overflow-hidden", !confirming && "invisible")}
        aria-hidden={confirming ? undefined : true}
        onKeyDown={(event) => {
          if (event.key === "Escape" && confirming) {
            event.stopPropagation();
            cancel();
          }
        }}
      >
        <section
          aria-labelledby={`${id}-t`}
          className={cn(blockReset, "mx-auto mt-3 max-w-md rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-pui-md")}
        >
          <h3 id={`${id}-t`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
            Restore to {label}?
          </h3>
          <p className={cn(blockReset, "mt-1 text-xs leading-relaxed text-pui-muted-foreground")}>{undoes}</p>
          {sum.files ? (
            <ul className={cn(listReset, "mt-3 max-h-40 divide-y divide-pui-border overflow-auto rounded-pui-lg border border-pui-border text-xs")}>
              {files.map((file) => (
                <li key={file.path} className={cn(blockReset, "flex items-center gap-2 px-2.5 py-1.5")}>
                  <FileIcon className="size-3.5 shrink-0 text-pui-muted-foreground" aria-hidden="true" />
                  <span className={cn(blockReset, "min-w-0 flex-1 truncate font-mono text-pui-foreground")}>{file.path}</span>
                  {file.added ? <span className={cn(blockReset, "shrink-0 font-mono text-pui-success-text tabular-nums")}>+{file.added}</span> : null}
                  {file.removed ? <span className={cn(blockReset, "shrink-0 font-mono text-pui-danger-text tabular-nums")}>−{file.removed}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          <div className={cn(blockReset, "mt-3 flex items-center justify-between gap-3")}>
            <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")}>
              {sum.added || sum.removed ? (
                <>
                  <span className={cn(blockReset, "text-pui-success-text")}>+{sum.added}</span> <span className={cn(blockReset, "text-pui-danger-text")}>−{sum.removed}</span> lines
                </>
              ) : (
                "You can redo afterwards."
              )}
            </span>
            <span className={cn(blockReset, "flex gap-2")}>
              <Button size="sm" variant="ghost" tone="neutral" onClick={cancel} tabIndex={confirming ? undefined : -1}>
                Cancel
              </Button>
              <Button ref={confirmRef} size="sm" tone="primary" onClick={confirm} tabIndex={confirming ? undefined : -1} leadingIcon={<RotateCcwIcon className="size-3.5" aria-hidden="true" />}>
                {restoreLabel}
              </Button>
            </span>
          </div>
        </section>
      </motion.div>
    </div>
  );
});
