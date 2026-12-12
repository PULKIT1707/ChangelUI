"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CircleCheckIcon, RotateCwIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import { useIsClient } from "../lib/use-is-client";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ConnectionState = "online" | "offline" | "unreachable" | "restored";

export interface ConnectionStatusProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the device has a network. Default: follows the browser's online/offline events after mount. */
  online?: boolean;
  /** Whether your server answers. false while online shows "Can't reach the server". Default true. */
  reachable?: boolean;
  /** Changes queued locally that haven't been sent yet. Default 0. */
  pending?: number;
  /** When the next automatic retry runs (epoch ms). Shows a countdown and a draining bar. */
  nextRetryAt?: number | null;
  /** Adds a "Retry now" button. */
  onRetry?: () => void;
  /** How many queued changes went through on reconnect. Shown in the "Back online" confirmation. */
  syncedCount?: number;
  /** How long the "Back online" confirmation stays before folding away, in ms. Default 3000. */
  confirmMs?: number;
  /** "inline" renders in flow; "top" and "bottom" are fixed to the viewport. Default "bottom". */
  position?: "top" | "bottom" | "inline";
  /** Called whenever the shown state changes. */
  onStateChange?: (state: ConnectionState) => void;
  offlineLabel?: string;
  unreachableLabel?: string;
  retryLabel?: string;
}

const positions = {
  top: "pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4",
  bottom: "pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4",
  inline: "relative flex w-full justify-center",
} as const;

const tones = { offline: "warning", unreachable: "danger", restored: "success" } as const;

function CloudOffGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn(blockReset, className)}>
      <path d="M7.5 18H17a4 4 0 0 0 1.6-7.7" />
      <path d="M15.6 7.1A5.5 5.5 0 0 0 6.2 9.6 4.2 4.2 0 0 0 4.4 17" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

function ServerOffGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn(blockReset, className)}>
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01" />
    </svg>
  );
}

function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}
const noSubscribe = () => () => {};
const alwaysOnline = () => true;

/** Follows navigator.onLine after hydration; true on the server. */
function useBrowserOnline(enabled: boolean): boolean {
  return React.useSyncExternalStore(enabled ? subscribeOnline : noSubscribe, enabled ? () => navigator.onLine : alwaysOnline, alwaysOnline);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Network state as a calm status instead of error toasts: a banner appears when the device is
 * offline or the server is unreachable, counts the changes waiting to sync, shows the next retry
 * as a countdown with Retry now, then confirms "Back online, 3 changes synced" and folds away.
 */
export const ConnectionStatus = React.forwardRef<HTMLDivElement, ConnectionStatusProps>(function ConnectionStatus(
  {
    online: onlineProp,
    reachable = true,
    pending = 0,
    nextRetryAt = null,
    onRetry,
    syncedCount,
    confirmMs = 3000,
    position = "bottom",
    onStateChange,
    offlineLabel = "You're offline",
    unreachableLabel = "Can't reach the server",
    retryLabel = "Retry now",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  const browserOnline = useBrowserOnline(onlineProp === undefined);
  const online = onlineProp ?? browserOnline;
  const down: ConnectionState | null = !online ? "offline" : !reachable ? "unreachable" : null;

  // "Back online" shows when the connection comes back, then folds away after confirmMs.
  const [prevDown, setPrevDown] = React.useState(down);
  const [restored, setRestored] = React.useState(false);
  if (prevDown !== down) {
    setPrevDown(down);
    setRestored(down == null);
  }
  React.useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => setRestored(false), confirmMs);
    return () => window.clearTimeout(timer);
  }, [restored, confirmMs]);

  const state: ConnectionState = down ?? (restored ? "restored" : "online");
  const onStateChangeRef = useLatestRef(onStateChange);
  const firstState = React.useRef(true);
  React.useEffect(() => {
    if (firstState.current) {
      firstState.current = false;
      return;
    }
    onStateChangeRef.current?.(state);
  }, [state, onStateChangeRef]);

  // Retry countdown: the bar drains from when this retry time was first seen.
  const [clock, setClock] = React.useState<{ at: number; from: number; now: number } | null>(null);
  const retryStart = React.useRef<{ at: number; from: number } | null>(null);
  const counting = isClient && down != null && nextRetryAt != null;
  React.useEffect(() => {
    if (!counting || nextRetryAt == null) return;
    if (retryStart.current?.at !== nextRetryAt) retryStart.current = { at: nextRetryAt, from: Date.now() };
    const from = retryStart.current.from;
    const tick = () => setClock({ at: nextRetryAt, from, now: Date.now() });
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [counting, nextRetryAt]);
  const active = counting && clock?.at === nextRetryAt ? clock : null;
  const remainingMs = active ? Math.max(0, active.at - active.now) : null;
  const fraction = active && remainingMs != null ? Math.min(1, remainingMs / Math.max(1, active.at - active.from)) : 0;
  const seconds = remainingMs == null ? null : Math.ceil(remainingMs / 1000);

  const visible = state !== "online";
  const tone = visible ? tones[state] : "neutral";
  const title = state === "offline" ? offlineLabel : state === "unreachable" ? unreachableLabel : "Back online";
  const detail =
    state === "restored"
      ? syncedCount
        ? `${plural(syncedCount, "change")} synced`
        : "Everything is up to date"
      : pending > 0
        ? `${plural(pending, "change")} saved on this device`
        : "Changes will be saved on this device";
  const countdown = seconds == null ? null : seconds > 0 ? `retrying in ${seconds}s` : "retrying…";
  const Glyph = state === "restored" ? CircleCheckIcon : state === "unreachable" ? ServerOffGlyph : CloudOffGlyph;

  return (
    <div ref={ref} data-state={state} data-position={position} {...props} className={cn(blockReset, positions[position], className)}>
      {/* Announce the state once; the ticking countdown stays out of the live region. */}
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {visible ? `${title}. ${detail}.` : ""}
      </span>
      <AnimatePresence initial={false}>
          {visible ? (
            <motion.div
              key="banner"
              layout={!reduced}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: position === "top" ? -14 : 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: position === "top" ? -10 : 10, scale: 0.97, transition: { duration: durations.fast, ease: easings.inQuint } }}
              transition={reduced ? { duration: 0 } : springs.layout}
              data-tone={tone}
              className={cn(
                blockReset,
                "pointer-events-auto relative flex w-full max-w-xl items-center gap-3 overflow-hidden rounded-pui-xl border border-(--pui-tone)/30 bg-pui-surface py-2.5 pr-2.5 pl-3 text-sm text-pui-surface-foreground shadow-pui-lg",
                toneClasses[tone],
              )}
            >
              <span aria-hidden="true" className={cn(blockReset, "absolute inset-0 bg-(--pui-tone)/8")} />
              <span aria-hidden="true" className={cn(blockReset, "relative inline-flex size-8 shrink-0 items-center justify-center rounded-pui-full bg-(--pui-tone)/15 text-(--pui-tone-text)")}>
                {state !== "restored" && !reduced ? (
                  <motion.span
                    className={cn(blockReset, "absolute inset-0 rounded-pui-full border border-(--pui-tone)/40")}
                    animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: easings.out }}
                  />
                ) : null}
                <Glyph className="size-4" />
              </span>
              <span className={cn(blockReset, "relative min-w-0 flex-1")}>
                <span aria-hidden="true" className={cn(blockReset, "block font-semibold text-pui-foreground")}>{title}</span>
                <span aria-hidden="true" className={cn(blockReset, "block truncate text-xs text-pui-muted-foreground tabular-nums")}>
                  {detail}
                  {countdown ? ` · ${countdown}` : null}
                </span>
              </span>
              {state !== "restored" && pending > 0 ? (
                <span className={cn(blockReset, "relative hidden shrink-0 rounded-pui-full bg-(--pui-tone)/15 px-2 py-0.5 text-xs font-semibold text-(--pui-tone-text) tabular-nums sm:inline")} aria-hidden="true">
                  {pending} queued
                </span>
              ) : null}
              {state !== "restored" && onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className={cn(
                    controlReset,
                    focusRing,
                    "relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 text-xs font-medium text-pui-foreground transition-colors hover:bg-pui-muted",
                  )}
                >
                  <RotateCwIcon className="size-3.5" aria-hidden="true" />
                  {retryLabel}
                </button>
              ) : null}
              {remainingMs != null ? (
                <span aria-hidden="true" className={cn(blockReset, "absolute inset-x-0 bottom-0 h-0.5 bg-(--pui-tone)/15")}>
                  <span
                    className={cn(blockReset, "block h-full origin-left bg-(--pui-tone) transition-transform duration-(--pui-duration-base) ease-linear")}
                    style={{ transform: `scaleX(${fraction})` }}
                  />
                </span>
              ) : null}
            </motion.div>
          ) : null}
      </AnimatePresence>
    </div>
  );
});
