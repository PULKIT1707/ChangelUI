"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { LockIcon, ShieldIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type StepUpMethod = "password" | "passkey";

export interface StepUpAuthProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /**
   * Checks the password. Return (or resolve) true when it is right; false or a thrown error shows
   * the error message.
   */
  onVerify: (password: string, method: StepUpMethod) => boolean | Promise<boolean>;
  /** Shows "Use a passkey" and calls this instead of reading the password. */
  onPasskey?: () => boolean | Promise<boolean>;
  /** How long the verification lasts. Default 600000 (10 minutes). */
  validForMs?: number;
  /** Heading of the re-verify card. Default "Confirm it's you". */
  title?: React.ReactNode;
  /** Why the check is needed, e.g. the action it protects. */
  description?: React.ReactNode;
  /** Error shown after a failed check. Default "That password isn't right. Try again." */
  errorMessage?: string;
  /** Rendered while verified: the sensitive controls this card protects. */
  children?: React.ReactNode;
  /** Fires with the expiry time (ms since epoch) after a successful check. */
  onVerified?: (until: number) => void;
  /** Fires when the verification runs out or is ended with "Lock now". */
  onExpire?: () => void;
}

const btn =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-pui-md px-3.5 text-sm font-medium transition-[background-color,opacity] disabled:cursor-not-allowed disabled:opacity-50";

function span(ms: number): string {
  return ms < 60000 ? `${Math.round(ms / 1000)} seconds` : `${Math.round(ms / 60000)} minutes`;
}

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Sudo mode for sensitive actions: an inline card that asks for the password (or a passkey) again
 * without signing out, then unlocks its children for a limited time with a visible countdown and a
 * "Lock now" button.
 */
export const StepUpAuth = React.forwardRef<HTMLDivElement, StepUpAuthProps>(function StepUpAuth(
  {
    onVerify,
    onPasskey,
    validForMs = 600000,
    title = "Confirm it's you",
    description,
    errorMessage = "That password isn't right. Try again.",
    children,
    onVerified,
    onExpire,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [until, setUntil] = React.useState<number | null>(null);
  const [left, setLeft] = React.useState(0);
  const verifiedRef = React.useRef<HTMLHeadingElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const focusNext = React.useRef<"verified" | "input" | null>(null);
  const onExpireRef = useLatestRef(onExpire);

  React.useEffect(() => {
    if (until === null) return;
    const tick = () => {
      const ms = until - Date.now();
      if (ms <= 0) {
        setUntil(null);
        onExpireRef.current?.();
      } else setLeft(ms);
    };
    tick();
    const t = window.setInterval(tick, 250);
    return () => window.clearInterval(t);
  }, [until, onExpireRef]);

  // The next panel mounts after the exit animation, so focus it from its ref callback.
  const setVerifiedEl = React.useCallback((el: HTMLHeadingElement | null) => {
    verifiedRef.current = el;
    if (el && focusNext.current === "verified") {
      focusNext.current = null;
      el.focus();
    }
  }, []);
  const setInputEl = React.useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (el && focusNext.current === "input") {
      focusNext.current = null;
      el.focus();
    }
  }, []);

  const run = async (method: StepUpMethod) => {
    if (busy) return;
    setBusy(true);
    setError(false);
    let ok = false;
    try {
      ok = method === "passkey" && onPasskey ? await onPasskey() : await onVerify(password, method);
    } catch {
      ok = false;
    }
    setBusy(false);
    if (ok) {
      const end = Date.now() + validForMs;
      setPassword("");
      setLeft(validForMs);
      focusNext.current = "verified";
      setUntil(end);
      onVerified?.(end);
    } else {
      setError(true);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  const lock = () => {
    focusNext.current = "input";
    setUntil(null);
    onExpire?.();
  };

  const verified = until !== null;
  const t = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };
  const progress = verified ? Math.min(1, left / validForMs) : 0;

  return (
    <div
      ref={ref}
      {...props}
      data-state={verified ? "verified" : "locked"}
      className={cn(
        blockReset,
        "w-full max-w-md overflow-hidden rounded-pui-lg border border-pui-border bg-pui-surface text-sm text-pui-foreground shadow-sm",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {verified ? (
          <motion.section
            key="verified"
            aria-labelledby={`${id}-vh`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={t}
            className={cn(blockReset, "flex flex-col gap-4 p-5")}
          >
            <div className={cn(blockReset, "flex items-start gap-3")}>
              <span
                aria-hidden="true"
                className={cn(blockReset, "grid size-9 shrink-0 place-items-center rounded-full bg-pui-success/15 text-pui-success-text")}
              >
                <ShieldIcon className="size-4" />
              </span>
              <div className={cn(blockReset, "min-w-0 flex-1")}>
                <h3
                  id={`${id}-vh`}
                  ref={setVerifiedEl}
                  tabIndex={-1}
                  className={cn(blockReset, "text-sm font-semibold text-pui-foreground outline-hidden")}
                >
                  Verified for{" "}
                  <span data-pui-step-up-left="" className={cn(blockReset, "tabular-nums")}>
                    {clock(left)}
                  </span>
                </h3>
                <p className={cn(blockReset, "mt-0.5 text-xs text-pui-muted-foreground")}>
                  You won't be asked again until the timer runs out.
                </p>
              </div>
              <button type="button" onClick={lock} className={cn(controlReset, focusRing, btn, "h-8 px-3 text-xs hover:bg-pui-muted")}>
                <LockIcon aria-hidden="true" className="size-3.5" />
                Lock now
              </button>
            </div>
            <div aria-hidden="true" className={cn(blockReset, "h-1 overflow-hidden rounded-full bg-pui-muted")}>
              <div
                className={cn(blockReset, "h-full origin-left rounded-full bg-pui-success transition-transform duration-300 ease-linear motion-reduce:transition-none")}
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            {children ? <div className={cn(blockReset, "flex flex-col gap-2")}>{children}</div> : null}
          </motion.section>
        ) : (
          <motion.form
            key="locked"
            aria-labelledby={`${id}-h`}
            aria-describedby={description ? `${id}-d` : undefined}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={t}
            onSubmit={(e) => {
              e.preventDefault();
              void run("password");
            }}
            className={cn(blockReset, "flex flex-col gap-4 p-5")}
          >
            <div className={cn(blockReset, "flex items-start gap-3")}>
              <span aria-hidden="true" className={cn(blockReset, "grid size-9 shrink-0 place-items-center rounded-full bg-pui-muted text-pui-foreground")}>
                <LockIcon className="size-4" />
              </span>
              <div className={cn(blockReset, "min-w-0")}>
                <h3 id={`${id}-h`} className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>
                  {title}
                </h3>
                {description ? (
                  <p id={`${id}-d`} className={cn(blockReset, "mt-0.5 text-xs text-pui-muted-foreground")}>
                    {description}
                  </p>
                ) : null}
              </div>
            </div>
            <div className={cn(blockReset, "flex flex-col gap-1.5")}>
              <label htmlFor={`${id}-pw`} className={cn(blockReset, "text-xs font-medium text-pui-foreground")}>
                Password
              </label>
              <motion.div
                animate={error && !reduced ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.36, ease: easings.out }}
              >
                <input
                  ref={setInputEl}
                  id={`${id}-pw`}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  disabled={busy}
                  aria-invalid={error || undefined}
                  aria-describedby={error ? `${id}-err` : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(false);
                  }}
                  className={cn(controlReset, fieldClasses, "h-9 px-3 text-sm", error && invalidClasses)}
                />
              </motion.div>
              {error ? (
                <p id={`${id}-err`} role="alert" className={cn(blockReset, "text-xs text-pui-danger-text")}>
                  {errorMessage}
                </p>
              ) : null}
            </div>
            <div className={cn(blockReset, "flex flex-wrap items-center gap-2")}>
              <button
                type="submit"
                disabled={busy || password.length === 0}
                className={cn(controlReset, focusRing, btn, "bg-pui-primary text-pui-primary-foreground hover:opacity-90")}
              >
                {busy ? "Checking…" : "Verify"}
              </button>
              {onPasskey ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run("passkey")}
                  className={cn(controlReset, focusRing, btn, "border border-pui-border hover:bg-pui-muted")}
                >
                  Use a passkey
                </button>
              ) : null}
              <span className={cn(blockReset, "ml-auto text-xs text-pui-muted-foreground")}>
                Lasts {span(validForMs)}
              </span>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {verified ? `Verified for ${span(validForMs)}` : ""}
      </span>
    </div>
  );
});
