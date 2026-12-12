"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { blockReset } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";

export type SessionState = "active" | "warning" | "expired";
export type SessionEndReason = "idle" | "manual" | "other-tab";

export interface SessionTimeoutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Idle time before the session ends, in ms. Default 15 minutes. */
  timeoutMs?: number;
  /** How long before the end the warning opens, in ms. Default 60 seconds. */
  warningMs?: number;
  /** Called when the user chooses to stay signed in (or activity in another tab extends it). */
  onExtend?: () => void;
  /** Runs before the session ends so you can save drafts. May return a promise. */
  onBeforeTimeout?: () => void | Promise<void>;
  /** Called when the session ends: idle, the Sign out button, or sign-out in another tab. */
  onTimeout?: (reason: SessionEndReason) => void;
  /** BroadcastChannel name shared by every tab of your app. Activity and sign-out sync across tabs. Set null to turn off. Default "pui-session". */
  channel?: string | null;
  /** Stops tracking, e.g. on public pages. Default false. */
  disabled?: boolean;
  /** "dialog" opens a modal warning; "inline" renders the warning card in flow (previews, embedded panels). Default "dialog". */
  variant?: "dialog" | "inline";
  /** Default "Are you still there?". */
  title?: React.ReactNode;
  /** Default "Stay signed in". */
  stayLabel?: string;
  /** Default "Sign out". */
  signOutLabel?: string;
  /** Shown after the session ends (inline variant). */
  expiredContent?: React.ReactNode;
}

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;

function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
}

function spoken(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return [m ? `${m} minute${m === 1 ? "" : "s"}` : null, s || !m ? `${s} second${s === 1 ? "" : "s"}` : null].filter(Boolean).join(" ");
}

function Ring({ fraction, reduced, label }: { fraction: number; reduced: boolean; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-16 shrink-0 items-center justify-center")}>
      <svg viewBox="0 0 64 64" className={cn(blockReset, "absolute inset-0 size-full -rotate-90")}>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="5" className="stroke-pui-muted" />
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - fraction) }}
          transition={reduced ? { duration: 0 } : { duration: 0.95, ease: "linear" }}
          className={fraction < 0.34 ? "stroke-pui-danger" : "stroke-pui-warning"}
        />
      </svg>
      <span className={cn(blockReset, "relative text-sm font-semibold text-pui-foreground tabular-nums")}>{label}</span>
    </span>
  );
}

/**
 * Idle session guard that protects unsaved work: warns before the session ends with a countdown
 * (Stay signed in or Sign out), keeps every open tab in step through a BroadcastChannel so one
 * active tab keeps them all alive, and runs your save hook before signing out.
 */
export const SessionTimeout = React.forwardRef<HTMLDivElement, SessionTimeoutProps>(function SessionTimeout(
  {
    timeoutMs = 15 * 60_000,
    warningMs = 60_000,
    onExtend,
    onBeforeTimeout,
    onTimeout,
    channel = "pui-session",
    disabled = false,
    variant = "dialog",
    title = "Are you still there?",
    stayLabel = "Stay signed in",
    signOutLabel = "Sign out",
    expiredContent,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = React.useState<SessionState>("active");
  const [remaining, setRemaining] = React.useState(warningMs);
  const lastActivity = React.useRef(0);
  const stateRef = React.useRef<SessionState>("active");
  const busRef = React.useRef<BroadcastChannel | null>(null);
  const handlers = useLatestRef({ onExtend, onBeforeTimeout, onTimeout });

  const setBoth = React.useCallback((next: SessionState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const end = React.useCallback(
    async (reason: SessionEndReason) => {
      if (stateRef.current === "expired") return;
      setBoth("expired");
      if (reason !== "other-tab") busRef.current?.postMessage({ type: "signout" });
      try {
        await handlers.current.onBeforeTimeout?.();
      } finally {
        handlers.current.onTimeout?.(reason);
      }
    },
    [handlers, setBoth],
  );

  const extend = React.useCallback(
    (broadcast: boolean) => {
      lastActivity.current = Date.now();
      if (broadcast) busRef.current?.postMessage({ type: "activity", at: lastActivity.current });
      if (stateRef.current === "warning") {
        setBoth("active");
        handlers.current.onExtend?.();
      }
    },
    [handlers, setBoth],
  );

  React.useEffect(() => {
    if (disabled) return;
    lastActivity.current = Date.now();
    stateRef.current = "active";
    const bus = channel && typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(channel) : null;
    busRef.current = bus;
    if (bus) {
      bus.onmessage = (event: MessageEvent<{ type?: string; at?: number }>) => {
        if (event.data?.type === "activity") {
          lastActivity.current = Math.max(lastActivity.current, event.data.at ?? Date.now());
          if (stateRef.current === "warning") extend(false);
        } else if (event.data?.type === "signout") {
          void end("other-tab");
        }
      };
    }
    let lastPost = 0;
    const onActivity = () => {
      // During the warning only the buttons count, so a stray mouse move can't hide it.
      if (stateRef.current !== "active") return;
      const now = Date.now();
      lastActivity.current = now;
      if (now - lastPost > 1000) {
        lastPost = now;
        bus?.postMessage({ type: "activity", at: now });
      }
    };
    for (const name of ACTIVITY_EVENTS) window.addEventListener(name, onActivity, { passive: true });
    const tick = () => {
      if (stateRef.current === "expired") return;
      const left = timeoutMs - (Date.now() - lastActivity.current);
      if (left <= 0) void end("idle");
      else if (left <= warningMs) {
        if (stateRef.current !== "warning") setBoth("warning");
        setRemaining(left);
      }
    };
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(timer);
      for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, onActivity);
      bus?.close();
      busRef.current = null;
    };
  }, [disabled, channel, timeoutMs, warningMs, end, extend, setBoth]);

  const fraction = Math.max(0, Math.min(1, remaining / warningMs));
  const description = (
    <>
      For your security you&apos;ll be signed out in <strong className="font-semibold text-pui-foreground tabular-nums">{spoken(remaining)}</strong>. Your work is saved first.
    </>
  );
  const actions = (
    <>
      <Button variant="ghost" tone="neutral" onClick={() => void end("manual")}>
        {signOutLabel}
      </Button>
      <Button data-autofocus="" onClick={() => extend(true)}>
        {stayLabel}
      </Button>
    </>
  );
  const ring = <Ring fraction={fraction} reduced={reduced} label={formatClock(remaining)} />;
  const open = state === "warning" && !disabled;

  return (
    <div ref={ref} data-state={state} data-variant={variant} {...props} className={cn(blockReset, variant === "inline" ? "w-full" : "contents", className)}>
      {variant === "dialog" ? (
        <Dialog open={open} onOpenChange={(next) => (next ? undefined : extend(true))}>
          <DialogContent size="sm" showClose={false}>
            <DialogHeader>
              <div className={cn(blockReset, "flex items-center gap-4")}>
                {ring}
                <div className={cn(blockReset, "min-w-0")}>
                  <DialogTitle>{title}</DialogTitle>
                  <DialogDescription className="mt-1">{description}</DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <DialogFooter>{actions}</DialogFooter>
          </DialogContent>
        </Dialog>
      ) : open ? (
        <motion.section
          role="alertdialog"
          aria-label={typeof title === "string" ? title : "Session timeout"}
          initial={reduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className={cn(blockReset, "flex flex-col gap-4 rounded-pui-xl border border-pui-warning/40 bg-pui-surface p-4 text-sm text-pui-surface-foreground shadow-pui-lg")}
        >
          <div className={cn(blockReset, "flex items-center gap-4")}>
            {ring}
            <div className={cn(blockReset, "min-w-0")}>
              <h3 className={cn(blockReset, "text-base font-semibold text-pui-foreground")}>{title}</h3>
              <p className={cn(blockReset, "mt-1 text-pui-muted-foreground")}>{description}</p>
            </div>
          </div>
          <div className={cn(blockReset, "flex justify-end gap-2")}>{actions}</div>
        </motion.section>
      ) : state === "expired" && variant === "inline" ? (
        <div role="status" className={cn(blockReset, "rounded-pui-xl border border-pui-border bg-pui-muted/50 p-4 text-sm text-pui-muted-foreground")}>
          {expiredContent ?? "You've been signed out. Your work was saved."}
        </div>
      ) : null}
    </div>
  );
});
