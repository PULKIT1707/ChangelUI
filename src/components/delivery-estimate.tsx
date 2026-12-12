"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface DeliveryEstimateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Order-by deadline for `arrival` (Date or ISO string). */
  cutoff: Date | string;
  /** Promised arrival when ordered before the cutoff, e.g. "Tomorrow, Dec 2". */
  arrival: React.ReactNode;
  /** Arrival once the cutoff has passed, e.g. "Thursday, Dec 3". */
  nextArrival?: React.ReactNode;
  /** Shipping option name, e.g. "Free delivery" or "Express · $9.99". */
  method?: React.ReactNode;
  /** Delivery postcode; shows the "Deliver to" row when set. */
  postalCode?: string;
  /** Makes the postcode editable inline. */
  onPostalCodeChange?: (code: string) => void;
  /** Length of the countdown window the ring represents. Default 24 hours. */
  windowHours?: number;
  /** Below this many minutes the countdown turns urgent. Default 60. */
  urgentMinutes?: number;
}
const subscribe = (onChange: () => void) => {
  const t = setInterval(onChange, 1000);
  return () => clearInterval(t);
};
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const getServerSnapshot = () => null;
/** Second-resolution clock: null on the server and during hydration. */
function useSecondClock(): number | null {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
function format(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h >= 1) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}
function Pin() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={cn(blockReset, "size-4 shrink-0")}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}
const R = 15;
const C = 2 * Math.PI * R;
/**
 * "Order within 2h 14m to get it tomorrow" for product and cart pages: a live countdown to the
 * shipping cutoff with a draining ring that turns urgent near the deadline, a graceful switch to
 * the next arrival date once it passes, and an inline-editable delivery postcode.
 */
export const DeliveryEstimate = React.forwardRef<HTMLDivElement, DeliveryEstimateProps>(function DeliveryEstimate(
  { cutoff, arrival, nextArrival, method, postalCode, onPostalCodeChange, windowHours = 24, urgentMinutes = 60, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const now = useSecondClock();
  const id = React.useId();
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(postalCode ?? "");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const changeRef = React.useRef<HTMLButtonElement>(null);
  const end = (cutoff instanceof Date ? cutoff : new Date(cutoff)).getTime();
  const left = now === null ? null : end - now;
  const missed = left !== null && left <= 0;
  const urgent = left !== null && !missed && left <= urgentMinutes * 60_000;
  const frac = left === null ? 1 : Math.min(1, Math.max(0, left / (windowHours * 3_600_000)));
  const phase = missed ? "missed" : urgent ? "urgent" : "open";
  React.useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);
  const save = () => {
    const code = draft.trim();
    if (code && code !== postalCode) onPostalCodeChange?.(code);
    setEditing(false);
    requestAnimationFrame(() => changeRef.current?.focus());
  };
  const cancel = () => {
    setDraft(postalCode ?? "");
    setEditing(false);
    requestAnimationFrame(() => changeRef.current?.focus());
  };
  return (
    <div
      ref={ref}
      data-phase={phase}
      {...props}
      className={cn(blockReset, "w-full rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground", className)}
    >
      <div className={cn(blockReset, "flex items-center gap-3.5")}>
        <svg aria-hidden="true" viewBox="0 0 36 36" className={cn(blockReset, "size-11 shrink-0 -rotate-90", missed ? "text-pui-muted-foreground" : urgent ? "text-pui-warning" : "text-pui-success")}>
          <circle cx="18" cy="18" r={R} fill="none" stroke="var(--pui-muted)" strokeWidth="3.5" />
          <motion.circle
            cx="18"
            cy="18"
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={C}
            initial={false}
            animate={{ strokeDashoffset: C * (1 - frac) }}
            transition={reduced ? { duration: 0 } : springs.smooth}
          />
          {urgent && !reduced ? (
            <motion.circle cx="18" cy="18" r={R} fill="none" stroke="currentColor" strokeWidth="1" animate={{ opacity: [0.5, 0], scale: [1, 1.18] }} style={{ transformOrigin: "18px 18px" }} transition={{ duration: 1.4, repeat: Infinity }} />
          ) : null}
        </svg>
        <div className={cn(blockReset, "min-w-0 flex-1")}>
          <AnimatePresence initial={false} mode="wait">
            <motion.p
              key={missed ? "missed" : "open"}
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              className={cn(blockReset, "text-sm leading-relaxed text-pui-foreground")}
            >
              {missed ? (
                <>
                  Order now to get it <strong className="font-semibold">{nextArrival ?? "soon"}</strong>
                </>
              ) : (
                <>
                  Order within{" "}
                  <time
                    dateTime={left === null ? undefined : `PT${Math.max(0, Math.floor(left / 1000))}S`}
                    className={cn("font-semibold tabular-nums", urgent ? "text-pui-warning-text" : "text-pui-success-text")}
                  >
                    {left === null ? "–h ––m" : format(left)}
                  </time>{" "}
                  to get it <strong className="font-semibold">{arrival}</strong>
                </>
              )}
            </motion.p>
          </AnimatePresence>
          {method ? <p className={cn(blockReset, "mt-0.5 text-xs text-pui-muted-foreground")}>{method}</p> : null}
        </div>
      </div>
      <span role="status" className="sr-only">
        {missed ? "The cutoff has passed. Delivery moves to the next date." : urgent ? `Less than ${urgentMinutes} minutes left to order for this delivery date.` : ""}
      </span>
      {postalCode !== undefined ? (
        <div className={cn(blockReset, "mt-3 flex min-h-8 items-center gap-2 border-t border-pui-border pt-3 text-sm text-pui-muted-foreground")}>
          <Pin />
          {editing ? (
            <form
              className={cn(blockReset, "flex flex-1 items-center gap-2")}
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <label htmlFor={`${id}-zip`} className="sr-only">
                Delivery postcode
              </label>
              <input
                ref={inputRef}
                id={`${id}-zip`}
                value={draft}
                onChange={(e) => setDraft(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    cancel();
                  }
                }}
                autoComplete="postal-code"
                maxLength={12}
                className={cn(controlReset, focusRing, "h-8 w-28 rounded-pui-md border border-pui-border bg-pui-background px-2 font-mono text-sm text-pui-foreground")}
              />
              <button type="submit" className={cn(controlReset, focusRing, "h-8 cursor-pointer rounded-pui-md bg-pui-primary px-3 text-xs font-medium text-pui-primary-foreground hover:bg-pui-primary/90")}>
                Update
              </button>
              <button type="button" onClick={cancel} className={cn(controlReset, focusRing, "h-8 cursor-pointer rounded-pui-md px-2 text-xs text-pui-muted-foreground hover:text-pui-foreground")}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <span>
                Deliver to <span className={cn(blockReset, "font-medium text-pui-foreground")}>{postalCode}</span>
              </span>
              {onPostalCodeChange ? (
                <button
                  ref={changeRef}
                  type="button"
                  onClick={() => {
                    setDraft(postalCode);
                    setEditing(true);
                  }}
                  aria-label={`Change delivery postcode, currently ${postalCode}`}
                  className={cn(controlReset, focusRing, "cursor-pointer rounded-pui-sm text-sm font-medium text-pui-primary-text underline-offset-4 hover:underline")}
                >
                  Change
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
});
