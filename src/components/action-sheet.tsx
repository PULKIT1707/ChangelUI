"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ModalLayer } from "../lib/modal";
import { easings, springs } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ActionSheetAction {
  id: string;
  label: React.ReactNode;
  /** Second line under the label. */
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Red text; with `confirmDestructive` it needs a second press. */
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface ActionSheetProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: React.ReactNode;
  /** Short explanation under the title. */
  message?: React.ReactNode;
  actions: ActionSheetAction[];
  /** Called with the action id after its own `onSelect`, before the sheet closes. */
  onAction?: (id: string) => void;
  /** Default "Cancel". */
  cancelLabel?: React.ReactNode;
  /** Destructive actions arm on the first press and run on the second. Default false. */
  confirmDestructive?: boolean;
  /** Hint shown while a destructive action is armed. Default "Press again to confirm". */
  confirmHint?: React.ReactNode;
  container?: Element | DocumentFragment | null;
}

const ARM_MS = 3000;

/**
 * Mobile-style action sheet: a short list of actions anchored to the bottom of the screen, with a
 * separate Cancel that receives focus first so Enter never triggers something destructive. Arrow
 * keys move between actions, Escape or a tap outside closes, and destructive actions can require a
 * second press.
 */
export const ActionSheet = React.forwardRef<HTMLDivElement, ActionSheetProps>(function ActionSheet(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    title,
    message,
    actions,
    onAction,
    cancelLabel = "Cancel",
    confirmDestructive = false,
    confirmHint = "Press again to confirm",
    container,
    className,
    onKeyDown,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const [armed, setArmed] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) setArmed(null);
  }, [open]);
  React.useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(null), ARM_MS);
    return () => window.clearTimeout(t);
  }, [armed]);

  const run = (action: ActionSheetAction) => {
    if (action.disabled) return;
    if (confirmDestructive && action.destructive && armed !== action.id) {
      setArmed(action.id);
      return;
    }
    action.onSelect?.();
    onAction?.(action.id);
    setOpen(false);
  };

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-pui-sheet-item]:not(:disabled)"));
    if (!buttons.length) return;
    event.preventDefault();
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : (at + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  const itemClass =
    "relative flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 px-4 py-3 text-center text-base transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted focus-visible:bg-pui-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring disabled:cursor-not-allowed disabled:opacity-45";

  return (
    <ModalLayer
      open={open}
      onDismiss={() => setOpen(false)}
      container={container}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 48 }}
      animate={{ opacity: 1, y: 0, transition: reduced ? { duration: 0.15 } : springs.layout }}
      exit={reduced ? { opacity: 0, transition: { duration: 0.12 } } : { opacity: 0, y: 48, transition: { duration: 0.18, ease: easings.inQuint } }}
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-describedby={message ? `${id}-msg` : undefined}
      aria-label={title ? undefined : "Actions"}
      {...props}
      ref={ref}
      onKeyDown={onKey}
      className={cn("inset-x-0 bottom-0 mx-auto flex w-full max-w-md flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] outline-hidden", className)}
    >
      <div className="overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-xl backdrop-blur-(--pui-surface-blur)">
        {title || message ? (
          <div className="border-b border-pui-border px-5 py-3.5 text-center">
            {title ? (
              <h2 id={`${id}-title`} className="m-0 text-sm font-semibold text-pui-surface-foreground">
                {title}
              </h2>
            ) : null}
            {message ? (
              <p id={`${id}-msg`} className="m-0 mt-0.5 text-sm text-pui-muted-foreground">
                {message}
              </p>
            ) : null}
          </div>
        ) : null}
        <ul className="m-0 list-none divide-y divide-pui-border p-0">
          {actions.map((action) => {
            const isArmed = armed === action.id;
            return (
              <li key={action.id}>
                <button
                  type="button"
                  data-pui-sheet-item=""
                  data-armed={isArmed ? "" : undefined}
                  disabled={action.disabled}
                  onClick={() => run(action)}
                  onBlur={() => isArmed && setArmed(null)}
                  className={cn(
                    controlReset,
                    itemClass,
                    action.destructive ? "text-pui-danger-text" : "text-pui-primary-text",
                    isArmed && "bg-pui-danger/10",
                  )}
                >
                  {action.icon ? (
                    <span aria-hidden="true" className="inline-flex size-5 shrink-0 items-center justify-center [&>svg]:size-5">
                      {action.icon}
                    </span>
                  ) : null}
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">{action.label}</span>
                    {action.description ? <span className="text-xs text-pui-muted-foreground">{action.description}</span> : null}
                    <AnimatePresence initial={false}>
                      {isArmed ? (
                        <motion.span
                          key="hint"
                          initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: reduced ? 0 : 0.18 }}
                          className="overflow-hidden text-xs font-medium"
                        >
                          {confirmHint}
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <span aria-live="polite" className="sr-only">
        {armed ? confirmHint : ""}
      </span>
      <button
        type="button"
        data-pui-sheet-item=""
        data-autofocus=""
        onClick={() => setOpen(false)}
        className={cn(
          controlReset,
          itemClass,
          blockReset,
          "rounded-pui-xl border border-pui-border bg-pui-surface font-semibold text-pui-surface-foreground shadow-pui-xl",
        )}
      >
        {cancelLabel}
      </button>
    </ModalLayer>
  );
});
