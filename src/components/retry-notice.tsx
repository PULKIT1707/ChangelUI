"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CircleCheckIcon, TriangleAlertIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { useDocumentVisible } from "../lib/use-document-visible";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Spinner } from "./spinner";
export type RetryNoticeState = "waiting" | "retrying" | "stopped" | "recovered";
export interface RetryNoticeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The failed request. Resolve to recover, reject to schedule the next attempt. */
  onRetry: () => unknown;
  /** Seconds to wait before each automatic attempt. Default [2, 5, 10, 30]. */
  delays?: readonly number[];
  /** Default "Couldn't load this". */
  title?: React.ReactNode;
  /** The reason, in plain words, e.g. "The server took too long to respond." */
  message?: React.ReactNode;
  /** Start counting down right away. Default true. */
  autoRetry?: boolean;
  /** Called once a retry succeeds. */
  onRecovered?: () => void;
  /** Shown after a successful retry. Default "Loaded. You're back on track." */
  recoveredLabel?: React.ReactNode;
}
const R = 9;
const C = 2 * Math.PI * R;
/**
 * An inline error that recovers on its own: it explains what failed, counts down to the next
 * automatic attempt with growing back-off (shown as a draining ring and "attempt 2 of 4"), and
 * offers Retry now and Stop. The countdown pauses in hidden tabs, and when retries run out it says
 * so and leaves a manual Retry.
 */
export const RetryNotice = React.forwardRef<HTMLDivElement, RetryNoticeProps>(function RetryNotice(
  { onRetry, delays = [2, 5, 10, 30], title = "Couldn't load this", message, autoRetry = true, onRecovered, recoveredLabel = "Loaded. You're back on track.", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const [state, setState] = React.useState<RetryNoticeState>(autoRetry && delays.length ? "waiting" : "stopped");
  const [attempt, setAttempt] = React.useState(0);
  const [remaining, setRemaining] = React.useState(delays[0] ?? 0);
  const [exhausted, setExhausted] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const auto = React.useRef(autoRetry);
  const latest = React.useRef(onRetry);
  latest.current = onRetry;
  const recovered = React.useRef(onRecovered);
  recovered.current = onRecovered;
  const delay = delays[attempt] ?? 0;
  const run = React.useCallback(async () => {
    setState("retrying");
    setAnnounce("Retrying…");
    try {
      await latest.current();
      setState("recovered");
      setAnnounce("Recovered.");
      recovered.current?.();
    } catch {
      const next = attempt + 1;
      if (auto.current && next < delays.length) {
        setAttempt(next);
        setRemaining(delays[next]!);
        setState("waiting");
        setAnnounce(`Still failing. Retrying in ${delays[next]} seconds, attempt ${next + 1} of ${delays.length}.`);
      } else {
        setExhausted(auto.current);
        setState("stopped");
        setAnnounce(auto.current ? "Automatic retries stopped." : "Retry failed.");
      }
    }
  }, [attempt, delays]);
  React.useEffect(() => {
    if (state !== "waiting" || !visible) return;
    if (remaining <= 0) {
      void run();
      return;
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [state, visible, remaining, run]);
  const fade = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };
  const ok = state === "recovered";
  return (
    <div
      ref={ref}
      {...props}
      data-state={state}
      className={cn(
        blockReset,
        "flex w-full max-w-lg items-start gap-3 rounded-pui-lg border p-4 text-sm transition-colors",
        ok ? "border-pui-success/40 bg-pui-success/8" : "border-pui-warning/40 bg-pui-warning/8",
        className,
      )}
    >
      <span aria-hidden="true" className={cn(blockReset, "relative mt-0.5 grid size-6 shrink-0 place-items-center", ok ? "text-pui-success-text" : "text-pui-warning-text")}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={ok ? "ok" : "warn"} initial={reduced ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={fade} className={cn(blockReset, "grid place-items-center")}>
            {ok ? <CircleCheckIcon className="size-5" /> : <TriangleAlertIcon className="size-5" />}
          </motion.span>
        </AnimatePresence>
      </span>
      <div className={cn(blockReset, "min-w-0 flex-1")}>
        <p className={cn(blockReset, "font-semibold text-pui-foreground")}>{ok ? recoveredLabel : title}</p>
        {!ok && message ? <p className={cn(blockReset, "mt-0.5 text-pui-muted-foreground")}>{message}</p> : null}
        {!ok ? (
          <div className={cn(blockReset, "mt-3 flex flex-wrap items-center gap-x-3 gap-y-2")}>
            <span className={cn(blockReset, "inline-flex min-h-8 items-center gap-2 text-xs text-pui-muted-foreground")}>
              {state === "waiting" ? (
                <>
                  <svg aria-hidden="true" viewBox="0 0 22 22" className="size-5.5 -rotate-90">
                    <circle cx="11" cy="11" r={R} fill="none" stroke="var(--pui-border)" strokeWidth="2" />
                    <circle
                      cx="11"
                      cy="11"
                      r={R}
                      fill="none"
                      stroke="var(--pui-warning)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={C}
                      strokeDashoffset={C * (1 - Math.max(0, remaining - 1) / Math.max(1, delay))}
                      style={{ transition: reduced ? "none" : "stroke-dashoffset 1s linear" }}
                    />
                  </svg>
                  <span aria-hidden="true" className="tabular-nums">
                    Retrying in {remaining}s · attempt {attempt + 1} of {delays.length}
                    {!visible ? " · paused" : ""}
                  </span>
                </>
              ) : state === "retrying" ? (
                <>
                  <Spinner size="sm" decorative />
                  <span aria-hidden="true">Retrying…</span>
                </>
              ) : (
                <span>{exhausted ? `Tried ${delays.length} times. Automatic retries stopped.` : "Automatic retries are off."}</span>
              )}
            </span>
            <span className={cn(blockReset, "ml-auto flex gap-2")}>
              {state === "waiting" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  tone="neutral"
                  onClick={() => {
                    auto.current = false;
                    setExhausted(false);
                    setState("stopped");
                    setAnnounce("Automatic retries stopped.");
                  }}
                >
                  Stop
                </Button>
              ) : null}
              <Button type="button" size="sm" variant="outline" tone="neutral" loading={state === "retrying"} loadingText="Retrying…" onClick={() => void run()}>
                {state === "waiting" ? "Retry now" : "Retry"}
              </Button>
            </span>
          </div>
        ) : null}
        <span role="status" className="sr-only">
          {announce}
        </span>
      </div>
    </div>
  );
});
