"use client";
import { motion, useAnimationControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { TriangleAlertIcon } from "../lib/icons";
import { blockReset, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";

export interface TypeToConfirmProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The exact text the user must type, usually the resource's name. */
  resourceName: string;
  /** Default `Delete ${resourceName}`. */
  title?: React.ReactNode;
  /** What happens, one item per line. */
  consequences?: readonly React.ReactNode[];
  /** Default "Delete". */
  confirmLabel?: string;
  /** Shown while onConfirm's promise is pending. Default "Deleting…". */
  pendingLabel?: string;
  /** May return a promise; a rejection shows its message and re-enables the form. */
  onConfirm?: () => void | Promise<void>;
  /** Shows a Cancel button. */
  onCancel?: () => void;
  /** Default true. */
  caseSensitive?: boolean;
  /** Default false. */
  disabled?: boolean;
}

/** Per-character match state of `typed` against `target`. */
export function matchProgress(typed: string, target: string, caseSensitive = true): ("match" | "miss" | "todo")[] {
  const norm = (s: string) => (caseSensitive ? s : s.toLowerCase());
  const a = norm(typed);
  const b = norm(target);
  return [...b].map((ch, i) => (i >= a.length ? "todo" : a[i] === ch ? "match" : "miss"));
}

/**
 * Confirmation for irreversible actions: lists the consequences, asks the user to type the
 * resource's name with live per-character feedback, and only arms the danger button on an exact
 * match. Submitting early shakes the field and says what is still missing.
 */
export const TypeToConfirm = React.forwardRef<HTMLDivElement, TypeToConfirmProps>(function TypeToConfirm(
  {
    resourceName,
    title,
    consequences,
    confirmLabel = "Delete",
    pendingLabel = "Deleting…",
    onConfirm,
    onCancel,
    caseSensitive = true,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const shake = useAnimationControls();
  const [typed, setTyped] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [hint, setHint] = React.useState<string | null>(null);
  const progress = matchProgress(typed, resourceName, caseSensitive);
  const matches = (caseSensitive ? typed : typed.toLowerCase()) === (caseSensitive ? resourceName : resourceName.toLowerCase());
  const misses = progress.filter((p) => p === "miss").length + Math.max(typed.length - resourceName.length, 0);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (disabled || pending) return;
    if (!matches) {
      setHint(misses ? "The name doesn't match yet; check the highlighted characters." : `Type ${resourceName.length - typed.length} more characters.`);
      if (!reduced) void shake.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.35 } });
      return;
    }
    setError(null);
    setPending(true);
    try {
      await onConfirm?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div ref={ref} {...props} className={cn(blockReset, "w-full max-w-md rounded-pui-xl border border-pui-danger/40 bg-pui-surface text-sm text-pui-surface-foreground shadow-pui-md", className)}>
      <form onSubmit={(event) => void submit(event)} aria-labelledby={`${id}-t`} noValidate>
        <div className={cn(blockReset, "flex gap-3 p-5 pb-4")}>
          <span aria-hidden="true" className={cn(blockReset, "grid size-9 shrink-0 place-items-center rounded-pui-full bg-pui-danger/12 text-pui-danger-text")}>
            <TriangleAlertIcon className="size-4.5" />
          </span>
          <div className={cn(blockReset, "min-w-0 flex-1")}>
            <h3 id={`${id}-t`} className={cn(blockReset, "text-base font-semibold text-pui-foreground")}>
              {title ?? (
                <>
                  Delete <span className="font-mono">{resourceName}</span>
                </>
              )}
            </h3>
            <p className={cn(blockReset, "mt-1 text-pui-muted-foreground")}>This can't be undone.</p>
            {consequences?.length ? (
              <ul className={cn(listReset, "mt-3 flex flex-col gap-1.5")} aria-label="What happens">
                {consequences.map((c, i) => (
                  <li key={i} className={cn(blockReset, "flex gap-2 text-pui-foreground")}>
                    <span aria-hidden="true" className={cn(blockReset, "mt-[7px] size-1.5 shrink-0 rounded-pui-full bg-pui-danger")} />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <div className={cn(blockReset, "border-t border-pui-border px-5 py-4")}>
          <label htmlFor={`${id}-i`} className={cn(blockReset, "block text-pui-foreground")}>
            Type <span className={cn(blockReset, "rounded-pui-sm bg-pui-muted px-1 py-0.5 font-mono font-semibold")}>{resourceName}</span> to confirm
          </label>
          <motion.div animate={shake} className={cn(blockReset, "mt-2")}>
            <input
              id={`${id}-i`}
              value={typed}
              disabled={disabled || pending}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={misses > 0 || undefined}
              aria-describedby={`${id}-p ${id}-h`}
              onChange={(event) => {
                setTyped(event.target.value);
                setHint(null);
                setError(null);
              }}
              className={cn(fieldClasses, "h-9 px-3 font-mono text-sm", misses > 0 && invalidClasses, matches && "border-pui-success")}
            />
          </motion.div>
          <p id={`${id}-p`} aria-hidden="true" className={cn(blockReset, "mt-2 flex flex-wrap font-mono text-xs tracking-wide")}>
            {[...resourceName].map((ch, i) => (
              <span
                key={i}
                className={cn(
                  blockReset,
                  "inline-block min-w-[0.6em] border-b-2 text-center transition-colors",
                  progress[i] === "match" ? "border-pui-success text-pui-success-text" : progress[i] === "miss" ? "border-pui-danger bg-pui-danger/12 text-pui-danger-text" : "border-pui-border text-pui-muted-foreground",
                )}
              >
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
          </p>
          <p id={`${id}-h`} role="status" className={cn(blockReset, "mt-2 min-h-4 text-xs", error || hint ? "text-pui-danger-text" : matches ? "text-pui-success-text" : "text-pui-muted-foreground")}>
            {error ?? hint ?? (matches ? "Name matches." : caseSensitive ? "Case-sensitive." : "")}
          </p>
        </div>
        <div className={cn(blockReset, "flex justify-end gap-2 rounded-b-pui-xl border-t border-pui-border bg-pui-muted/40 px-5 py-3")}>
          {onCancel ? (
            <Button type="button" size="sm" variant="ghost" tone="neutral" onClick={onCancel} disabled={pending}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" size="sm" tone="danger" aria-disabled={!matches || disabled || undefined} className={cn(!matches && "opacity-50")} loading={pending} loadingText={pendingLabel} disabled={disabled}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </div>
  );
});
