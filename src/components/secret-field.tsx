"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SecretFieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** The secret itself. */
  value: string;
  /** Visible label, also the accessible name. */
  label: string;
  /** Helper text under the field. */
  hint?: React.ReactNode;
  /** Characters kept visible at the start while masked (e.g. a "sk_live_" prefix). Default 0. */
  visibleStart?: number;
  /** Characters kept visible at the end while masked. Default 4. */
  visibleEnd?: number;
  /** Hides the value again after this long. 0 never auto-hides. Default 30000. */
  revealMs?: number;
  onReveal?: (revealed: boolean) => void;
  /** Fires after a successful copy. */
  onCopy?: () => void;
}

const iconBtn =
  "inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground transition-colors hover:bg-pui-muted hover:text-pui-foreground";

/**
 * A read-only field for API keys, tokens and webhook secrets: masked by default with the start
 * and end kept visible so you can tell keys apart, Copy that works without revealing, and a
 * reveal that hides itself again after a countdown so a secret isn't left on screen.
 */
export const SecretField = React.forwardRef<HTMLDivElement, SecretFieldProps>(function SecretField(
  { value, label, hint, visibleStart = 0, visibleEnd = 4, revealMs = 30000, onReveal, onCopy, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [revealed, setRevealedState] = React.useState(false);
  const [left, setLeft] = React.useState(0);
  const { copy, copied } = useCopyToClipboard();
  const onRevealRef = useLatestRef(onReveal);
  const setRevealed = React.useCallback((r: boolean) => {
    setRevealedState(r);
    onRevealRef.current?.(r);
  }, [onRevealRef]);

  React.useEffect(() => {
    if (!revealed || revealMs <= 0) return;
    const end = Date.now() + revealMs;
    setLeft(Math.ceil(revealMs / 1000));
    const tick = window.setInterval(() => {
      const s = Math.ceil((end - Date.now()) / 1000);
      if (s <= 0) {
        window.clearInterval(tick);
        setRevealed(false);
      } else setLeft(s);
    }, 250);
    return () => window.clearInterval(tick);
  }, [revealed, revealMs, setRevealed]);

  const start = Math.min(visibleStart, value.length);
  const end = Math.min(visibleEnd, Math.max(0, value.length - start));
  const hidden = Math.max(0, value.length - start - end);
  const dots = "•".repeat(Math.min(Math.max(hidden, 4), 24));
  const t = reduced ? { duration: 0 } : { duration: durations.fast, ease: easings.out };

  return (
    <div ref={ref} {...props} data-state={revealed ? "revealed" : "masked"} className={cn(blockReset, "flex w-full max-w-md flex-col gap-1.5 text-sm", className)}>
      <span id={`${id}-label`} className={cn(blockReset, "text-sm font-medium text-pui-foreground")}>
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn(
          blockReset,
          "relative flex h-10 items-center gap-1 overflow-hidden rounded-pui-md border border-pui-border bg-pui-muted/40 pl-3 pr-1",
        )}
      >
        <code
          aria-label={revealed ? undefined : `${label}, hidden${end ? `, ends in ${value.slice(value.length - end)}` : ""}`}
          className={cn(blockReset, "min-w-0 flex-1 select-all truncate font-mono text-[13px] text-pui-foreground")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={revealed ? "on" : "off"}
              initial={{ opacity: 0, filter: reduced ? "none" : "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: reduced ? "none" : "blur(4px)" }}
              transition={t}
              className={cn(blockReset, "inline")}
            >
              {revealed ? (
                value
              ) : (
                <>
                  {value.slice(0, start)}
                  <span aria-hidden="true" className={cn(blockReset, "tracking-[0.12em] text-pui-muted-foreground")}>
                    {dots}
                  </span>
                  {value.slice(value.length - end)}
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </code>
        {revealed && revealMs > 0 ? (
          <span className={cn(blockReset, "shrink-0 px-1 text-[11px] tabular-nums text-pui-muted-foreground")} aria-hidden="true">
            {left}s
          </span>
        ) : null}
        <button
          type="button"
          aria-pressed={revealed}
          aria-label={revealed ? `Hide ${label}` : `Show ${label}`}
          onClick={() => setRevealed(!revealed)}
          className={cn(controlReset, focusRing, iconBtn)}
        >
          {revealed ? <EyeOffIcon aria-hidden="true" className="size-4" /> : <EyeIcon aria-hidden="true" className="size-4" />}
        </button>
        <button
          type="button"
          aria-label={copied ? `${label} copied` : `Copy ${label}`}
          onClick={() => {
            void copy(value).then((ok) => ok && onCopy?.());
          }}
          className={cn(controlReset, focusRing, iconBtn, copied && "text-pui-success-text hover:text-pui-success-text")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "ok" : "copy"}
              initial={reduced ? false : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
              transition={t}
              className={cn(blockReset, "inline-grid")}
            >
              {copied ? <CheckIcon aria-hidden="true" className="size-4" /> : <CopyIcon aria-hidden="true" className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </button>
        {revealed && revealMs > 0 ? (
          <motion.span
            key="timer"
            aria-hidden="true"
            data-pui-secret-timer=""
            className={cn(blockReset, "absolute inset-x-0 bottom-0 h-0.5 origin-left bg-pui-primary")}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: reduced ? 1 : 0 }}
            transition={reduced ? { duration: 0 } : { duration: revealMs / 1000, ease: "linear" }}
          />
        ) : null}
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {copied ? `${label} copied to clipboard` : revealed ? `${label} shown${revealMs > 0 ? `, hides in ${Math.round(revealMs / 1000)} seconds` : ""}` : ""}
      </span>
      {hint ? (
        <span id={`${id}-hint`} className={cn(blockReset, "text-xs text-pui-muted-foreground")}>
          {hint}
        </span>
      ) : null}
    </div>
  );
});
