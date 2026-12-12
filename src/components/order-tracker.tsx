"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, ChevronDownIcon, CopyIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface OrderTrackerStep {
  id: string;
  label: string;
  /** Shown under the label, e.g. "Dec 1, 9:14 AM". */
  time?: string;
}
export interface OrderTrackerEvent {
  time: string;
  label: string;
  location?: string;
}
export type OrderTrackerStatus = "on-track" | "delayed" | "exception" | "delivered";
export interface OrderTrackerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Default: Ordered, Packed, Shipped, Out for delivery, Delivered. */
  steps?: OrderTrackerStep[];
  /** Index of the current step; earlier steps are complete. Default 0. */
  current?: number;
  /** Headline, e.g. "Arriving Thursday, Dec 4". */
  eta?: React.ReactNode;
  /** Default: derived ("delivered" on the last step, else "on-track"). */
  status?: OrderTrackerStatus;
  carrier?: string;
  trackingNumber?: string;
  /** Carrier scan history, newest first, behind a "Show details" disclosure. */
  events?: OrderTrackerEvent[];
  /** Start with the history open. Default false. */
  defaultExpanded?: boolean;
}
const DEFAULT_STEPS: OrderTrackerStep[] = [
  { id: "ordered", label: "Ordered" },
  { id: "packed", label: "Packed" },
  { id: "shipped", label: "Shipped" },
  { id: "out", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
];
const STATUS: Record<OrderTrackerStatus, { label: string; tone: keyof typeof toneClasses }> = {
  "on-track": { label: "On track", tone: "primary" },
  delayed: { label: "Delayed", tone: "warning" },
  exception: { label: "Needs attention", tone: "danger" },
  delivered: { label: "Delivered", tone: "success" },
};
function Truck({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 6.5h11v9H2zM13 9.5h4.2L21 13v2.5h-8z" fill="var(--pui-surface)" />
      <circle cx="6" cy="17.5" r="1.8" fill="var(--pui-surface)" />
      <circle cx="17" cy="17.5" r="1.8" fill="var(--pui-surface)" />
    </svg>
  );
}
/**
 * Shipment tracker for order pages: an ETA headline with a status badge, a progress rail that a
 * small truck drives along to the current step, a copyable tracking number and a disclosure with
 * the carrier's scan history.
 */
export const OrderTracker = React.forwardRef<HTMLDivElement, OrderTrackerProps>(function OrderTracker(
  { steps = DEFAULT_STEPS, current = 0, eta, status, carrier, trackingNumber, events, defaultExpanded = false, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const { copy, copied } = useCopyToClipboard();
  const last = Math.max(0, steps.length - 1);
  const at = Math.min(Math.max(0, Math.round(current)), last);
  const state = status ?? (at === last ? "delivered" : "on-track");
  const meta = STATUS[state];
  const pct = last === 0 ? 100 : (at / last) * 100;
  const t = reduced ? { duration: 0 } : springs.gentle;
  return (
    <div
      ref={ref}
      data-status={state}
      {...props}
      className={cn(blockReset, "w-full rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-xs sm:p-5", toneClasses[meta.tone], className)}
    >
      <div className={cn(blockReset, "flex flex-wrap items-start justify-between gap-3")}>
        <div className={cn(blockReset, "min-w-0")}>
          {eta ? <p className={cn(blockReset, "text-lg font-semibold tracking-tight text-pui-foreground")}>{eta}</p> : null}
          {carrier || trackingNumber ? (
            <p className={cn(blockReset, "mt-1 flex flex-wrap items-center gap-x-2 text-sm text-pui-muted-foreground")}>
              {carrier ? <span>{carrier}</span> : null}
              {trackingNumber ? (
                <button
                  type="button"
                  onClick={() => void copy(trackingNumber)}
                  aria-label={copied ? "Tracking number copied" : `Copy tracking number ${trackingNumber}`}
                  className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm font-mono text-xs text-pui-foreground hover:text-pui-primary-text")}
                >
                  {trackingNumber}
                  {copied ? <CheckIcon aria-hidden="true" className={cn(blockReset, "size-3.5 text-pui-success-text")} /> : <CopyIcon aria-hidden="true" className={cn(blockReset, "size-3.5 opacity-70")} />}
                </button>
              ) : null}
            </p>
          ) : null}
        </div>
        <span className={cn(blockReset, "inline-flex items-center gap-1.5 rounded-full bg-(--pui-tone)/12 px-2.5 py-1 text-xs font-medium text-(--pui-tone-text)")}>
          <span aria-hidden="true" className={cn(blockReset, "relative size-1.5 rounded-full bg-(--pui-tone)")}>
            {state !== "delivered" && !reduced ? <span className={cn(blockReset, "absolute inset-0 animate-ping rounded-full bg-(--pui-tone)")} /> : null}
          </span>
          {meta.label}
        </span>
      </div>
      <div className={cn(blockReset, "relative mt-6 px-3")}>
        <div aria-hidden="true" className={cn(blockReset, "absolute inset-x-3 top-[0.6875rem] h-1 rounded-full bg-pui-muted")}>
          <motion.div
            initial={reduced ? false : { width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={t}
            className={cn(blockReset, "h-full rounded-full bg-(--pui-tone)")}
          />
          <motion.span
            initial={reduced ? false : { left: "0%" }}
            animate={{ left: `${pct}%` }}
            transition={t}
            className={cn(blockReset, "absolute -top-7 -translate-x-1/2 text-(--pui-tone-text)", at === last && "opacity-0")}
          >
            <motion.span
              className={cn(blockReset, "block")}
              animate={reduced || at === last ? undefined : { y: [0, -1.5, 0] }}
              transition={reduced ? undefined : { duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <Truck className={cn(blockReset, "size-5")} />
            </motion.span>
          </motion.span>
        </div>
        <ol aria-label="Shipment progress" className={cn(listReset, "relative flex justify-between")}>
          {steps.map((s, i) => {
            const done = i < at || (i === at && i === last);
            const isCurrent = i === at;
            return (
              <li
                key={s.id}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(blockReset, "flex w-0 flex-1 flex-col items-center text-center first:items-start first:text-left last:items-end last:text-right")}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "relative grid size-6 place-items-center rounded-full border-2 transition-colors duration-300",
                    done ? "border-(--pui-tone) bg-(--pui-tone) text-(--pui-tone-fg)" : isCurrent ? "border-(--pui-tone) bg-pui-surface" : "border-pui-border bg-pui-surface",
                  )}
                >
                  {done ? (
                    <CheckIcon className={cn(blockReset, "size-3.5")} />
                  ) : isCurrent ? (
                    <span className={cn(blockReset, "size-2 rounded-full bg-(--pui-tone)")} />
                  ) : null}
                </span>
                <span className={cn(blockReset, "mt-2 max-w-[7rem] text-xs font-medium sm:text-sm", i <= at ? "text-pui-foreground" : "text-pui-muted-foreground")}>
                  {s.label}
                  <span className="sr-only">{done ? ", complete" : isCurrent ? ", current" : ", upcoming"}</span>
                </span>
                {s.time ? <span className={cn(blockReset, "mt-0.5 hidden text-xs tabular-nums text-pui-muted-foreground sm:block")}>{s.time}</span> : null}
              </li>
            );
          })}
        </ol>
      </div>
      {events?.length ? (
        <div className={cn(blockReset, "mt-5 border-t border-pui-border pt-3")}>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={`${id}-events`}
            onClick={() => setExpanded((v) => !v)}
            className={cn(controlReset, focusRing, "inline-flex cursor-pointer items-center gap-1 rounded-pui-sm text-sm font-medium text-pui-foreground hover:text-pui-primary-text")}
          >
            {expanded ? "Hide details" : `Show details (${events.length})`}
            <ChevronDownIcon aria-hidden="true" className={cn(blockReset, "size-4 transition-transform", expanded && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {expanded ? (
              <motion.div
                id={`${id}-events`}
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                transition={reduced ? { duration: 0 } : springs.layout}
                className={cn(blockReset, "overflow-hidden")}
              >
                <ol aria-label="Tracking history" className={cn(listReset, "mt-3 flex flex-col")}>
                  {events.map((e, i) => (
                    <li key={`${e.time}-${i}`} className={cn(blockReset, "relative grid grid-cols-[7.5rem_1fr] gap-3 pb-3 pl-4 text-sm last:pb-0")}>
                      <span aria-hidden="true" className={cn(blockReset, "absolute left-0 top-1.5 size-2 rounded-full", i === 0 ? "bg-(--pui-tone)" : "bg-pui-border")} />
                      {i < events.length - 1 ? <span aria-hidden="true" className={cn(blockReset, "absolute bottom-0 left-[0.1875rem] top-4 w-px bg-pui-border")} /> : null}
                      <span className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>{e.time}</span>
                      <span className={cn(blockReset, "min-w-0")}>
                        <span className={cn(blockReset, "block text-pui-foreground")}>{e.label}</span>
                        {e.location ? <span className={cn(blockReset, "block text-xs text-pui-muted-foreground")}>{e.location}</span> : null}
                      </span>
                    </li>
                  ))}
                </ol>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  );
});
