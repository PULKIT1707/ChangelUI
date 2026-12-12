"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { RotateCwIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useDocumentVisible } from "../lib/use-document-visible";
import { useIsClient } from "../lib/use-is-client";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type RefreshState = "idle" | "refreshing" | "stale" | "error";

export interface RefreshIndicatorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** When the data was last loaded (ms, Date or ISO). null shows "Not loaded yet". */
  lastUpdated: number | Date | string | null;
  /** Load fresh data. A returned promise keeps the spinner until it settles; a rejection shows Retry. */
  onRefresh: () => unknown;
  /** Refresh automatically on this cadence (ms). Pauses while the tab is hidden. Omit to refresh manually. */
  intervalMs?: number;
  /** After this age (ms) the label warns that the data may be out of date. Default 300000 (5 min). */
  staleAfterMs?: number;
  /** BCP 47 locale for "2 min ago". Default "en". */
  locale?: string;
  /** Default "md". */
  size?: "sm" | "md";
}

function toMs(value: number | Date | string): number {
  return typeof value === "number" ? value : new Date(value).getTime();
}

function relative(ageMs: number, locale: string): string {
  const seconds = Math.round(ageMs / 1000);
  if (seconds < 10) return "just now";
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  if (seconds < 60) return format.format(-seconds, "second");
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return format.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return format.format(-hours, "hour");
  return format.format(-Math.round(hours / 24), "day");
}

const ringRadius = 9;
const ringLength = 2 * Math.PI * ringRadius;

/**
 * "Updated 2 min ago" for dashboards and feeds: a refresh button that spins while your promise
 * runs, an optional auto-refresh whose countdown fills a ring around the icon and pauses in
 * background tabs, a warning tone once the data goes stale, and a Retry state when a refresh fails.
 */
export const RefreshIndicator = React.forwardRef<HTMLDivElement, RefreshIndicatorProps>(function RefreshIndicator(
  { lastUpdated, onRefresh, intervalMs, staleAfterMs = 300_000, locale = "en", size = "md", className, ...props },
  ref,
) {
  const isClient = useIsClient();
  const reduced = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const [now, setNow] = React.useState<number | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const onRefreshRef = useLatestRef(onRefresh);
  const busyRef = React.useRef(false);
  const updatedMs = lastUpdated == null ? null : toMs(lastUpdated);
  const [cycleStart, setCycleStart] = React.useState<number | null>(null);

  React.useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const refresh = React.useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await onRefreshRef.current();
    } catch {
      setFailed(true);
    } finally {
      busyRef.current = false;
      setBusy(false);
      setCycleStart(Date.now());
    }
  }, [onRefreshRef]);

  // Auto refresh: count from the later of the last load and the last attempt.
  const period = intervalMs ?? 0;
  const auto = period > 0 && isClient;
  const base = Math.max(updatedMs ?? 0, cycleStart ?? 0) || (now ?? 0);
  const elapsed = now != null ? now - base : 0;
  const progress = auto ? Math.min(1, Math.max(0, elapsed / period)) : 0;
  React.useEffect(() => {
    if (!auto || !visible || busy || failed || now == null) return;
    if (elapsed >= period) void refresh();
  }, [auto, visible, busy, failed, now, elapsed, period, refresh]);
  React.useEffect(() => {
    if (visible && auto) setCycleStart((c) => c ?? Date.now());
  }, [visible, auto]);

  const age = updatedMs != null && now != null ? Math.max(0, now - updatedMs) : null;
  const state: RefreshState = busy ? "refreshing" : failed ? "error" : age != null && age > staleAfterMs ? "stale" : "idle";
  const text =
    state === "refreshing"
      ? "Refreshing…"
      : state === "error"
        ? "Couldn't refresh"
        : updatedMs == null
          ? "Not loaded yet"
          : age == null
            ? "Updated"
            : `Updated ${relative(age, locale)}`;
  const exact =
    updatedMs != null && isClient
      ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium" }).format(updatedMs)
      : undefined;
  const nextIn = auto && !busy && !failed && visible ? Math.max(0, Math.ceil((period - elapsed) / 1000)) : null;

  return (
    <div
      ref={ref}
      data-state={state}
      {...props}
      className={cn(
        blockReset,
        "inline-flex items-center gap-1.5 rounded-pui-full border py-0.5 pl-2.5 pr-0.5",
        size === "sm" ? "text-xs" : "text-sm",
        state === "stale"
          ? "border-pui-warning/40 bg-pui-warning/10 text-pui-warning-text"
          : state === "error"
            ? "border-pui-danger/40 bg-pui-danger/10 text-pui-danger-text"
            : "border-pui-border bg-pui-background text-pui-muted-foreground",
        className,
      )}
    >
      {state === "stale" || state === "error" ? (
        <span aria-hidden="true" className={cn(blockReset, "size-1.5 shrink-0 rounded-pui-full bg-current")} />
      ) : null}
      <span role="status" title={exact} className={cn(blockReset, "relative whitespace-nowrap tabular-nums")}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state === "idle" || state === "stale" ? "time" : state}
            className={cn(blockReset, "inline-block")}
            initial={reduced ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.15, ease: easings.out }}
          >
            {text}
            {state === "stale" ? <span className={cn(blockReset, "sr-only")}>. Data may be out of date.</span> : null}
          </motion.span>
        </AnimatePresence>
      </span>
      <button
        type="button"
        onClick={() => void refresh()}
        disabled={busy}
        aria-label={failed ? "Retry refresh" : nextIn != null ? `Refresh now (auto refresh in ${nextIn} seconds)` : "Refresh now"}
        className={cn(
          controlReset,
          focusRing,
          "relative flex cursor-pointer items-center justify-center gap-1 rounded-pui-full text-current hover:bg-pui-muted disabled:cursor-progress",
          failed ? "h-6 px-2 text-xs font-medium" : "size-6",
        )}
      >
        {auto && !failed ? (
          <svg aria-hidden="true" width={22} height={22} viewBox="0 0 22 22" className={cn(blockReset, "pointer-events-none absolute -rotate-90")}>
            <circle cx="11" cy="11" r={ringRadius} fill="none" stroke="var(--pui-border)" strokeWidth="1.5" />
            <circle
              cx="11"
              cy="11"
              r={ringRadius}
              fill="none"
              stroke="var(--pui-primary)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={ringLength}
              strokeDashoffset={(1 - progress) * ringLength}
              style={{ transition: reduced ? undefined : "stroke-dashoffset 1s linear" }}
            />
          </svg>
        ) : null}
        <motion.span
          className={cn(blockReset, "flex")}
          animate={busy && !reduced ? { rotate: 360 } : { rotate: 0 }}
          transition={busy && !reduced ? { duration: 0.9, repeat: Infinity, ease: "linear" } : { duration: 0 }}
        >
          <RotateCwIcon className="size-3.5" />
        </motion.span>
        {failed ? "Retry" : null}
      </button>
    </div>
  );
});
