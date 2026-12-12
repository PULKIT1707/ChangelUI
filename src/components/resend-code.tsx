"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { RotateCwIcon } from "../lib/icons";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ResendCodeStatus = "ready" | "sending" | "cooldown" | "error" | "exhausted";

export interface ResendCodeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Sends a new code. Return a promise to show the sending state; a rejection shows the error state. */
  onResend: () => void | Promise<unknown>;
  /** Wait between sends, in seconds. Default 30. */
  cooldownSeconds?: number;
  /** Start in cooldown, because the first code was just sent. Default true. */
  startInCooldown?: boolean;
  /** Resends allowed before the button gives up and shows `exhaustedText`. Default: unlimited. */
  maxAttempts?: number;
  /** Default "Didn't get a code?". */
  prompt?: React.ReactNode;
  /** Default "Resend code". */
  resendLabel?: string;
  /** Default "Sending…". */
  sendingLabel?: string;
  /** Default (s) => `Resend in 0:${s}`. */
  cooldownLabel?: (secondsLeft: number) => string;
  /** Default "New code sent". */
  sentText?: string;
  /** Default "Couldn't send. Try again". */
  errorText?: string;
  /** Default "Too many attempts. Try another method". */
  exhaustedText?: React.ReactNode;
  onStatusChange?: (status: ResendCodeStatus) => void;
}

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const defaultCooldownLabel = (s: number) => `Resend in ${clock(s)}`;

/**
 * The "Didn't get a code? Resend" line under a verification form, with the states teams usually
 * forget: a visible countdown (with a draining bar) so people stop hammering the link, a sending
 * state, a retryable error, an attempt limit, and polite live announcements for each change.
 */
export const ResendCode = React.forwardRef<HTMLDivElement, ResendCodeProps>(function ResendCode(
  {
    onResend,
    cooldownSeconds = 30,
    startInCooldown = true,
    maxAttempts,
    prompt = "Didn't get a code?",
    resendLabel = "Resend code",
    sendingLabel = "Sending…",
    cooldownLabel = defaultCooldownLabel,
    sentText = "New code sent",
    errorText = "Couldn't send. Try again",
    exhaustedText = "Too many attempts. Try another method",
    onStatusChange,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const total = Math.max(1, Math.round(cooldownSeconds));
  const [status, setStatus] = React.useState<ResendCodeStatus>(startInCooldown ? "cooldown" : "ready");
  const [left, setLeft] = React.useState(startInCooldown ? total : 0);
  const [attempts, setAttempts] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const [cycle, setCycle] = React.useState(0);
  const deadline = React.useRef<number | null>(null);
  const onStatusRef = useLatestRef(onStatusChange);
  const mounted = React.useRef(true);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  React.useEffect(() => {
    onStatusRef.current?.(status);
  }, [status, onStatusRef]);

  React.useEffect(() => {
    if (status !== "cooldown") return;
    deadline.current ??= Date.now() + total * 1000;
    const tick = () => {
      const ms = (deadline.current ?? 0) - Date.now();
      const s = Math.max(0, Math.ceil(ms / 1000));
      setLeft(s);
      if (s === 0) {
        deadline.current = null;
        setStatus("ready");
        setAnnounce("You can request a new code now");
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [status, total, cycle]);

  const send = async () => {
    if (status !== "ready" && status !== "error") return;
    setStatus("sending");
    setAnnounce("");
    try {
      await onResend();
      if (!mounted.current) return;
      const used = attempts + 1;
      setAttempts(used);
      setAnnounce(sentText);
      if (maxAttempts !== undefined && used >= maxAttempts) {
        setStatus("exhausted");
        return;
      }
      deadline.current = Date.now() + total * 1000;
      setLeft(total);
      setCycle((c) => c + 1);
      setStatus("cooldown");
    } catch {
      if (!mounted.current) return;
      setStatus("error");
      setAnnounce(errorText);
    }
  };

  const remaining = maxAttempts === undefined ? null : Math.max(0, maxAttempts - attempts);
  const disabled = status === "sending" || status === "cooldown";

  return (
    <div
      ref={ref}
      data-status={status}
      {...props}
      className={cn(blockReset, "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-pui-muted-foreground", className)}
    >
      {status === "exhausted" ? (
        <span className={cn(blockReset, "text-pui-warning-text")}>{exhaustedText}</span>
      ) : (
        <>
          {status === "error" ? (
            <span className={cn(blockReset, "text-pui-danger-text")}>{errorText}.</span>
          ) : (
            <span className={cn(blockReset)}>{prompt}</span>
          )}
          <button
            type="button"
            onClick={() => void send()}
            aria-disabled={disabled || undefined}
            aria-busy={status === "sending" || undefined}
            className={cn(
              controlReset,
              focusRing,
              "relative inline-flex cursor-pointer items-center gap-1 overflow-hidden rounded-pui-sm px-0.5 font-medium tabular-nums transition-colors",
              disabled ? "cursor-default text-pui-muted-foreground" : "text-pui-primary-text hover:underline",
            )}
          >
            {status === "sending" ? (
              <motion.span
                aria-hidden="true"
                className={cn(blockReset, "inline-flex")}
                animate={reduced ? undefined : { rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
              >
                <RotateCwIcon className="size-3.5" />
              </motion.span>
            ) : null}
            {status === "sending" ? sendingLabel : status === "cooldown" ? cooldownLabel(left) : resendLabel}
            {status === "cooldown" && !reduced ? (
              <motion.span
                key={cycle}
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: left, ease: "linear" }}
                className={cn(blockReset, "absolute inset-x-0.5 bottom-0 h-px origin-left bg-pui-primary/50")}
              />
            ) : null}
          </button>
          {remaining !== null && remaining > 0 && remaining <= 2 && status !== "sending" ? (
            <span className={cn(blockReset, "text-xs")}>
              ({remaining} {remaining === 1 ? "try" : "tries"} left)
            </span>
          ) : null}
        </>
      )}
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {announce}
      </span>
    </div>
  );
});
