"use client";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { TriangleAlertIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Kbd } from "./kbd";
export interface UnsavedChangesBarProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** Number of changed fields. The bar shows while this is above 0 (or while `open` is true). */
  changes: number;
  /** Force the bar open or closed. Default `changes > 0`. */
  open?: boolean;
  /** May return a promise: the bar shows Saving until it settles. */
  onSave?: () => void | Promise<unknown>;
  onDiscard?: () => void;
  /**
   * Change this value (a counter or timestamp) to shake the bar, e.g. when the user tries to
   * leave the page with pending changes.
   */
  attention?: number;
  /** "fixed" pins the bar to the bottom of the viewport; "inline" leaves it in flow. Default "fixed". */
  position?: "fixed" | "inline";
  /** Save on Cmd/Ctrl+S while the bar is open. Default true. */
  shortcut?: boolean;
  /** Message. Default "{n} unsaved change(s)". */
  message?: React.ReactNode;
  labels?: Partial<Record<"save" | "saving" | "discard" | "attention", string>>;
}
const defaultLabels = { save: "Save changes", saving: "Saving…", discard: "Discard", attention: "Save or discard your changes first" };
/**
 * A sticky save bar for long forms: slides up with a count of changed fields, Discard and Save
 * (Cmd/Ctrl+S works too), shows Saving while the save promise runs, and shakes with a warning line
 * when you bump `attention`, such as on an attempt to leave the page.
 */
export const UnsavedChangesBar = React.forwardRef<HTMLDivElement, UnsavedChangesBarProps>(function UnsavedChangesBar(
  {
    changes,
    open,
    onSave,
    onDiscard,
    attention,
    position = "fixed",
    shortcut = true,
    message,
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const visible = open ?? changes > 0;
  const [saving, setSaving] = React.useState(false);
  const [nudged, setNudged] = React.useState(false);
  const controls = useAnimationControls();
  const save = React.useCallback(async () => {
    if (!onSave || saving) return;
    setSaving(true);
    try {
      await onSave();
    } finally {
      setSaving(false);
    }
  }, [onSave, saving]);
  const saveRef = useLatestRef(save);
  // Shake on every new attention value (not on mount).
  const first = React.useRef(attention);
  React.useEffect(() => {
    if (attention === undefined || attention === first.current) return;
    first.current = attention;
    if (!visible) return;
    setNudged(true);
    if (!reduced) void controls.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.45 } });
  }, [attention, visible, reduced, controls]);
  React.useEffect(() => {
    if (!visible) setNudged(false);
  }, [visible]);
  React.useEffect(() => {
    if (!visible || !shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, shortcut, saveRef]);
  const count = message ?? `${changes} unsaved change${changes === 1 ? "" : "s"}`;
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Unsaved changes"
      {...props}
      className={cn(
        blockReset,
        position === "fixed" ? "pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4" : "flex justify-center",
        className,
      )}
    >
      <AnimatePresence>
        {visible ? (
          <motion.div
            key="bar"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={reduced ? { duration: 0.12 } : springs.snappy}
            className="pointer-events-auto w-full max-w-xl"
          >
            <motion.div
              animate={controls}
              data-nudged={nudged ? "" : undefined}
              className={cn(
                blockReset,
                "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-pui-xl border bg-pui-surface px-4 py-2.5 text-pui-surface-foreground shadow-pui-lg transition-[border-color,box-shadow] duration-(--pui-duration-base)",
                nudged ? "border-pui-warning ring-4 ring-pui-warning/20" : "border-pui-border",
              )}
            >
              <span className={cn(blockReset, "relative flex size-2.5 shrink-0")} aria-hidden="true">
                <span className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-pui-warning motion-safe:animate-ping opacity-60")} />
                <span className={cn(blockReset, "relative size-2.5 rounded-pui-full bg-pui-warning")} />
              </span>
              <div className={cn(blockReset, "min-w-0 flex-1")} aria-live="polite">
                <p className={cn(blockReset, "text-sm font-medium")}>{count}</p>
                {nudged ? (
                  <p className={cn(blockReset, "flex items-center gap-1 text-xs text-pui-warning-text")}>
                    <TriangleAlertIcon aria-hidden="true" className="size-3.5" />
                    {text.attention}
                  </p>
                ) : null}
              </div>
              {onDiscard ? (
                <Button size="sm" variant="ghost" tone="neutral" disabled={saving} onClick={onDiscard}>
                  {text.discard}
                </Button>
              ) : null}
              {onSave ? (
                <Button size="sm" loading={saving} loadingText={text.saving} onClick={() => void save()} trailingIcon={shortcut ? <Kbd size="sm" className="hidden border-pui-primary-foreground/30 bg-pui-primary-foreground/10 text-pui-primary-foreground sm:inline-flex">⌘S</Kbd> : undefined}>
                  {text.save}
                </Button>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
