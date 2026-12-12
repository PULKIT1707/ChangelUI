"use client";
import { motion, useAnimationControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { mulberry32 } from "../lib/random";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useIsClient } from "../lib/use-is-client";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PinPadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Digits in the PIN. Default 4. */
  length?: number;
  /**
   * Called with the full PIN. Return (or resolve) `false` to reject it: the dots shake and clear.
   * Anything else counts as accepted.
   */
  onComplete?: (pin: string) => boolean | void | Promise<boolean | void>;
  /** Fires on every digit change. */
  onValueChange?: (pin: string) => void;
  /** Shuffle the digit keys on mount and after every wrong PIN, against shoulder surfing. Default false. */
  scramble?: boolean;
  /** Heading above the dots. Default "Enter PIN". */
  label?: React.ReactNode;
  /** Message shown after a rejected PIN. Default "Wrong PIN. Try again." */
  errorMessage?: string;
  /** Message shown after an accepted PIN. Default "Unlocked". */
  successMessage?: string;
  /** Extra action in the bottom-left key (e.g. "Forgot?" or a biometric button). */
  secondaryAction?: React.ReactNode;
  disabled?: boolean;
}

type Status = "idle" | "checking" | "error" | "success";
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const LETTERS: Record<string, string> = { "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ" };

function shuffle(list: string[], seed: number): string[] {
  const rand = mulberry32(seed);
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = out[i] as string;
    out[i] = out[j] as string;
    out[j] = a;
  }
  return out;
}

function BackspaceIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset)}>
      <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z" />
      <path d="m16 9-5 6M11 9l5 6" />
    </svg>
  );
}

/**
 * Numeric keypad for app locks, kiosks and point-of-sale: dots that pop as digits land, physical
 * keyboard support, a shake on a wrong PIN, live progress for screen readers and optional key
 * scrambling against shoulder surfing.
 */
export const PinPad = React.forwardRef<HTMLDivElement, PinPadProps>(function PinPad(
  {
    length = 4,
    onComplete,
    onValueChange,
    scramble = false,
    label = "Enter PIN",
    errorMessage = "Wrong PIN. Try again.",
    successMessage = "Unlocked",
    secondaryAction,
    disabled = false,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const shake = useAnimationControls();
  const labelId = React.useId();
  const [pin, setPin] = React.useState("");
  const [status, setStatus] = React.useState<Status>("idle");
  const isClient = useIsClient();
  const [seed, setSeed] = React.useState(() => Math.floor(Math.random() * 2 ** 31));
  // The server and the hydration pass use the plain order; the shuffle starts after mount.
  const order = React.useMemo(() => (scramble && isClient ? shuffle(DIGITS, seed) : DIGITS), [scramble, isClient, seed]);
  const [pressed, setPressed] = React.useState<string | null>(null);
  const onCompleteRef = useLatestRef(onComplete);

  const locked = disabled || status === "checking" || status === "success";

  const update = (next: string) => {
    setPin(next);
    onValueChange?.(next);
  };

  const submit = async (full: string) => {
    setStatus("checking");
    let ok: boolean | void = true;
    try {
      ok = await onCompleteRef.current?.(full);
    } catch {
      ok = false;
    }
    if (ok === false) {
      setStatus("error");
      if (scramble) setSeed((s) => s + 7919);
      if (!reduced) await shake.start({ x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.42 } });
      update("");
    } else {
      setStatus("success");
    }
  };

  const press = (digit: string) => {
    if (locked || pin.length >= length) return;
    const next = pin + digit;
    if (status === "error") setStatus("idle");
    update(next);
    if (next.length === length) void submit(next);
  };

  const erase = () => {
    if (locked || pin.length === 0) return;
    update(pin.slice(0, -1));
  };

  const flash = (key: string) => {
    setPressed(key);
    window.setTimeout(() => setPressed((p) => (p === key ? null : p)), 120);
  };

  const keyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      flash(e.key);
      press(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      flash("back");
      erase();
    }
  };

  const message = status === "error" ? errorMessage : status === "success" ? successMessage : status === "checking" ? "Checking…" : `${pin.length} of ${length} digits entered`;

  const keyClass = (key: string) =>
    cn(
      controlReset,
      focusRing,
      "relative flex aspect-square w-full cursor-pointer select-none flex-col items-center justify-center rounded-pui-full text-pui-foreground transition-[background-color,transform] duration-100",
      "bg-pui-muted/70 hover:bg-pui-muted active:scale-95 disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none",
      pressed === key && "scale-95 bg-pui-muted",
    );

  const last = order[9] as string;
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={labelId}
      {...props}
      data-status={status}
      className={cn(blockReset, "flex w-full max-w-[18rem] flex-col items-center gap-6 text-pui-foreground", className)}
    >
      <div className={cn(blockReset, "flex flex-col items-center gap-3")}>
        <p id={labelId} className={cn(blockReset, "text-sm font-medium")}>
          {label}
        </p>
        <motion.div animate={shake} className={cn(blockReset, "flex items-center gap-3")} aria-hidden="true">
          {Array.from({ length }, (_, i) => {
            const filled = i < pin.length || status === "success";
            return (
              <motion.span
                key={i}
                data-filled={filled || undefined}
                animate={reduced ? undefined : { scale: filled ? [1, 1.35, 1] : 1 }}
                transition={springs.bouncy}
                className={cn(
                  blockReset,
                  "size-3.5 rounded-pui-full border-2 transition-colors duration-200",
                  status === "error"
                    ? "border-pui-danger bg-pui-danger"
                    : status === "success"
                      ? "border-pui-success bg-pui-success"
                      : filled
                        ? "border-pui-primary bg-pui-primary"
                        : "border-pui-muted-foreground/50 bg-transparent",
                )}
              />
            );
          })}
        </motion.div>
        <p
          aria-live="polite"
          className={cn(
            blockReset,
            "min-h-5 text-xs",
            status === "error" ? "text-pui-danger-text" : status === "success" ? "text-pui-success-text" : "text-pui-muted-foreground",
          )}
        >
          {message}
        </p>
      </div>
      <div className={cn(blockReset, "grid w-full grid-cols-3 gap-3")}>
        {order.slice(0, 9).map((d) => (
          <button key={d} type="button" disabled={locked} onClick={() => press(d)} onKeyDown={keyDown} className={keyClass(d)} aria-label={d}>
            <span className={cn(blockReset, "text-2xl font-medium leading-none tabular-nums")}>{d}</span>
            {!scramble && LETTERS[d] ? <span aria-hidden="true" className={cn(blockReset, "mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-pui-muted-foreground")}>{LETTERS[d]}</span> : null}
          </button>
        ))}
        <div className={cn(blockReset, "flex items-center justify-center text-sm")}>{secondaryAction}</div>
        <button type="button" disabled={locked} onClick={() => press(last)} onKeyDown={keyDown} className={keyClass(last)} aria-label={last}>
          <span className={cn(blockReset, "text-2xl font-medium leading-none tabular-nums")}>{last}</span>
        </button>
        <button
          type="button"
          disabled={locked || pin.length === 0}
          onClick={erase}
          onKeyDown={keyDown}
          aria-label="Delete last digit"
          className={cn(keyClass("back"), "bg-transparent hover:bg-pui-muted/60")}
        >
          <BackspaceIcon />
        </button>
      </div>
    </div>
  );
});
