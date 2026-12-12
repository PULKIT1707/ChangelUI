"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { TriangleAlertIcon } from "../lib/icons";
import { blockReset, controlReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";

export interface RenameDialogProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title" | "onSubmit"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Current name. */
  value: string;
  /** Saves the new name. Return a promise to show a pending state; a rejection shows its message. */
  onSubmit: (name: string) => void | Promise<unknown>;
  /** Names already taken in the same place (compared case-insensitively). */
  existingNames?: string[];
  /** Extra rule; return an error message or null. */
  validate?: (name: string) => string | null;
  /** Default "Rename". */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Field label. Default "Name". */
  label?: string;
  /** Default "Rename". */
  submitLabel?: React.ReactNode;
  /** Treat the part after the last dot as an extension: select only the base name and warn when it changes. Default true. */
  fileName?: boolean;
  /** Default 255. */
  maxLength?: number;
  /** Element that opens the dialog. */
  trigger?: React.ReactElement;
}

const FORBIDDEN = /[/\\:*?"<>|]/;

function extOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1) : "";
}

/**
 * Rename dialog that gets the small things right: the base name is preselected so typing keeps the
 * extension, Enter saves, duplicates and illegal characters are caught as you type, an unchanged
 * name can't be submitted, changing the extension shows a warning, and a failed save keeps the
 * dialog open with the reason.
 */
export const RenameDialog = React.forwardRef<HTMLDivElement, RenameDialogProps>(function RenameDialog(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    value,
    onSubmit,
    existingNames,
    validate,
    title = "Rename",
    description,
    label = "Name",
    submitLabel = "Rename",
    fileName = true,
    maxLength = 255,
    trigger,
    className,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const [draft, setDraft] = React.useState(value);
  const [touched, setTouched] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Each opening starts from the current name with the base name selected.
  const [lastOpen, setLastOpen] = React.useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setDraft(value);
      setTouched(false);
      setSaveError(null);
      setPending(false);
    }
  }
  React.useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const input = inputRef.current;
      if (!input) return;
      input.focus();
      const dot = fileName ? input.value.lastIndexOf(".") : -1;
      input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, fileName]);

  const name = draft.trim();
  const taken = (existingNames ?? []).some((n) => n.toLowerCase() === name.toLowerCase() && n.toLowerCase() !== value.toLowerCase());
  const error = !name
    ? "Name can't be empty."
    : FORBIDDEN.test(name)
      ? 'Names can\'t contain / \\ : * ? " < > |'
      : name.length > maxLength
        ? `Use ${maxLength} characters or fewer.`
        : taken
          ? `“${name}” is already taken. Choose a different name.`
          : (validate?.(name) ?? null);
  const unchanged = name === value;
  const oldExt = fileName ? extOf(value) : "";
  const newExt = fileName ? extOf(name) : "";
  const extWarning = !error && fileName && oldExt.toLowerCase() !== newExt.toLowerCase();
  const showError = (touched || saveError) && (error || saveError);
  const message = error ?? saveError;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (error || pending) return;
    if (unchanged) {
      setOpen(false);
      return;
    }
    setSaveError(null);
    const result = onSubmit(name);
    if (!result) {
      setOpen(false);
      return;
    }
    setPending(true);
    result.then(
      () => {
        setPending(false);
        setOpen(false);
      },
      (err: unknown) => {
        setPending(false);
        setSaveError(err instanceof Error && err.message ? err.message : "Couldn't rename. Try again.");
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (!pending || next) && setOpen(next)} dismissible={!pending}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent ref={ref} size="sm" initialFocus={inputRef} {...props} className={cn(blockReset, className)}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-input`} className="text-sm font-medium text-pui-foreground">
              {label}
            </label>
            <input
              ref={inputRef}
              id={`${id}-input`}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setTouched(true);
                setSaveError(null);
              }}
              disabled={pending}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={showError ? true : undefined}
              aria-describedby={`${id}-msg`}
              className={cn(controlReset, fieldClasses, "h-10 px-3 text-sm", showError && invalidClasses)}
            />
            <div id={`${id}-msg`} aria-live="polite" className="min-h-5 text-xs">
              <AnimatePresence initial={false} mode="wait">
                {showError ? (
                  <motion.p key="err" initial={reduced ? false : { opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="m-0 text-pui-danger-text">
                    {message}
                  </motion.p>
                ) : extWarning ? (
                  <motion.p
                    key="ext"
                    initial={reduced ? false : { opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="m-0 flex items-center gap-1.5 text-pui-warning-text"
                  >
                    <TriangleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    {newExt
                      ? `Changing .${oldExt || "(none)"} to .${newExt} may stop the file opening.`
                      : `Removing .${oldExt} may stop the file opening.`}
                  </motion.p>
                ) : (
                  <motion.p key="hint" initial={false} animate={{ opacity: 1 }} className="m-0 text-pui-muted-foreground">
                    {name.length}/{maxLength}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" tone="neutral" disabled={pending} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={pending} disabled={Boolean(error) || unchanged}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});
