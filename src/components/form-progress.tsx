"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon, CircleCheckIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FormProgressField {
  /** The id of the field's input; the default jump focuses `document.getElementById(id)`. */
  id: string;
  label: string;
  complete: boolean;
  /** Default true. Optional fields are listed but don't count toward progress. */
  required?: boolean;
}

export interface FormProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  fields: readonly FormProgressField[];
  /** Called instead of the default scroll-and-focus when a field is chosen. */
  onJump?: (id: string) => void;
  /** Heading. Default "Required fields". */
  title?: string;
  /** Stick to the top of the scroll container. Default false. */
  sticky?: boolean;
}

function defaultJump(id: string, reduced: boolean) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
}

/**
 * A progress meter for long forms: counts the required fields that are done, shows one tick per
 * field and jumps straight to the next missing one, so validation becomes navigation.
 */
export const FormProgress = React.forwardRef<HTMLDivElement, FormProgressProps>(function FormProgress(
  { fields, onJump, title = "Required fields", sticky = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const required = fields.filter((f) => f.required !== false);
  const done = required.filter((f) => f.complete).length;
  const total = required.length;
  const pct = total ? Math.round((done / total) * 100) : 100;
  const missing = required.filter((f) => !f.complete);
  const optionalLeft = fields.filter((f) => f.required === false && !f.complete).length;
  const [lastJump, setLastJump] = React.useState<string | null>(null);
  // Cycle through missing fields: start after the one jumped to last.
  const after = lastJump ? required.findIndex((f) => f.id === lastJump) : -1;
  const next = missing.find((f) => required.indexOf(f) > after) ?? missing[0];
  const complete = total > 0 && missing.length === 0;

  const jump = (fieldId: string) => {
    setLastJump(fieldId);
    if (onJump) onJump(fieldId);
    else defaultJump(fieldId, reduced);
  };

  const fade = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      data-state={complete ? "complete" : "incomplete"}
      className={cn(
        blockReset,
        "z-10 flex w-full flex-col gap-2.5 rounded-pui-lg border border-pui-border bg-pui-surface/95 p-3 text-sm text-pui-foreground shadow-pui-sm backdrop-blur-sm",
        sticky && "sticky top-0",
        className,
      )}
    >
      <div className={cn(blockReset, "flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5")}>
        <div className={cn(blockReset, "flex min-w-0 items-baseline gap-2")}>
          <span id={`${id}-title`} className={cn(blockReset, "font-medium")}>
            {title}
          </span>
          <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")} aria-live="polite">
            {done} of {total} done{optionalLeft ? ` · ${optionalLeft} optional left` : ""}
          </span>
        </div>
        <AnimatePresence initial={false} mode="popLayout">
          {complete ? (
            <motion.span
              key="done"
              initial={{ opacity: 0, scale: reduced ? 1 : 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? { duration: 0 } : springs.snappy}
              className={cn(blockReset, "inline-flex items-center gap-1.5 text-xs font-medium text-pui-success-text")}
            >
              <CircleCheckIcon aria-hidden="true" className="size-4" />
              Ready to submit
            </motion.span>
          ) : next ? (
            <motion.button
              key="next"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              onClick={() => jump(next.id)}
              className={cn(
                controlReset,
                focusRing,
                "inline-flex h-7 cursor-pointer items-center gap-1 rounded-pui-md bg-pui-primary px-2.5 text-xs font-medium text-pui-primary-foreground transition-opacity hover:opacity-90",
              )}
            >
              Next: {next.label}
              <ChevronRightIcon aria-hidden="true" className="size-3.5" />
            </motion.button>
          ) : null}
        </AnimatePresence>
      </div>
      <div
        role="progressbar"
        aria-label={`${title} completed`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${done} of ${total} required fields done`}
        className={cn(blockReset, "relative h-1.5 w-full overflow-hidden rounded-full bg-pui-muted")}
      >
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={reduced ? { duration: 0 } : springs.smooth}
          className={cn(blockReset, "absolute inset-y-0 left-0 block rounded-full", complete ? "bg-pui-success" : "bg-pui-primary")}
        />
      </div>
      {total > 0 ? (
        <ul aria-label="Fields" className={cn(listReset, "flex flex-wrap gap-1")}>
          {required.map((f) => (
            <li key={f.id} className={blockReset}>
              <button
                type="button"
                onClick={() => jump(f.id)}
                aria-label={`${f.label}, ${f.complete ? "done" : "missing"}`}
                data-complete={f.complete ? "" : undefined}
                className={cn(
                  controlReset,
                  focusRing,
                  "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border px-2 text-xs transition-colors",
                  f.complete
                    ? "border-transparent bg-pui-success/12 text-pui-success-text hover:bg-pui-success/20"
                    : "border-dashed border-pui-border text-pui-muted-foreground hover:border-pui-ring hover:text-pui-foreground",
                )}
              >
                <span aria-hidden="true" className={cn(blockReset, "size-1.5 rounded-full", f.complete ? "bg-pui-success" : "bg-pui-border")} />
                {f.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
});
