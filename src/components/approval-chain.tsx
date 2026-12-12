"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { BellIcon, CheckIcon, ClockIcon, MinusIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ApprovalStepStatus = "approved" | "rejected" | "pending" | "skipped";

export interface ApprovalStep {
  id: string;
  /** Approver or group name. */
  name: string;
  /** Why they're in the chain, e.g. "Finance". */
  role?: string;
  status: ApprovalStepStatus;
  /** When they decided, or since when they've been waiting ("2 days"). Shown as given. */
  meta?: string;
  /** Their comment, shown under the step. */
  note?: string;
}

export interface ApprovalChainProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: readonly ApprovalStep[];
  /** Heading. Default "Approvals". */
  title?: string;
  /** Shows Remind on the current step. Return a promise to show a sending state. */
  onRemind?: (stepId: string) => void | Promise<unknown>;
}

const dot: Record<ApprovalStepStatus | "waiting", string> = {
  approved: "bg-pui-success text-pui-success-foreground",
  rejected: "bg-pui-danger text-pui-danger-foreground",
  pending: "bg-pui-surface text-pui-primary ring-2 ring-pui-primary",
  skipped: "bg-pui-muted text-pui-muted-foreground",
  waiting: "bg-pui-surface text-pui-muted-foreground ring-1 ring-pui-border",
};

/**
 * Shows where a request sits in a sequential sign-off: who approved, who is up now and for how
 * long, who comes after, and where a rejection stopped it. The current approver gets a Remind
 * button that cools down after use, so requesters stop pinging people by hand.
 */
export const ApprovalChain = React.forwardRef<HTMLDivElement, ApprovalChainProps>(function ApprovalChain(
  { steps, title = "Approvals", onRemind, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [reminded, setReminded] = React.useState<Record<string, "sending" | "sent">>({});
  const rejectedAt = steps.findIndex((s) => s.status === "rejected");
  const currentAt = rejectedAt >= 0 ? -1 : steps.findIndex((s) => s.status === "pending");
  const approved = steps.filter((s) => s.status === "approved" || s.status === "skipped").length;
  const done = steps.length > 0 && approved === steps.length;
  const outcome = rejectedAt >= 0 ? "Rejected" : done ? "Approved" : `${approved} of ${steps.length} approved`;
  const pct = steps.length ? (approved / steps.length) * 100 : 0;

  const remind = (sid: string) => {
    if (!onRemind || reminded[sid]) return;
    setReminded((r) => ({ ...r, [sid]: "sending" }));
    Promise.resolve(onRemind(sid)).then(
      () => setReminded((r) => ({ ...r, [sid]: "sent" })),
      () =>
        setReminded((r) => {
          const next = { ...r };
          delete next[sid];
          return next;
        }),
    );
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={`${id}-title`}
      {...props}
      data-state={rejectedAt >= 0 ? "rejected" : done ? "approved" : "pending"}
      className={cn(
        blockReset,
        "w-full max-w-md rounded-pui-lg border border-pui-border bg-pui-surface p-4 text-sm text-pui-foreground shadow-pui-sm",
        className,
      )}
    >
      <div className={cn(blockReset, "mb-3 flex items-baseline justify-between gap-3")}>
        <h3 id={`${id}-title`} className={cn(blockReset, "text-sm font-semibold")}>
          {title}
        </h3>
        <span
          className={cn(
            blockReset,
            "text-xs font-medium tabular-nums",
            rejectedAt >= 0 ? "text-pui-danger-text" : done ? "text-pui-success-text" : "text-pui-muted-foreground",
          )}
        >
          {outcome}
        </span>
      </div>
      <div aria-hidden="true" className={cn(blockReset, "mb-4 h-1 overflow-hidden rounded-full bg-pui-muted")}>
        <motion.div
          className={cn(blockReset, "h-full rounded-full", rejectedAt >= 0 ? "bg-pui-danger" : "bg-pui-success")}
          initial={false}
          animate={{ width: `${rejectedAt >= 0 ? 100 : pct}%` }}
          transition={reduced ? { duration: 0 } : { duration: durations.slow, ease: easings.out }}
        />
      </div>
      <ol aria-label={`${title}: ${outcome}`} className={cn(listReset, "flex flex-col")}>
        {steps.map((s, i) => {
          const unreached = (rejectedAt >= 0 && i > rejectedAt) || (currentAt >= 0 && i > currentAt && s.status === "pending");
          const current = i === currentAt;
          const look = unreached ? "waiting" : s.status;
          const statusText = unreached
            ? rejectedAt >= 0
              ? "Not reached"
              : "Up next"
            : s.status === "approved"
              ? "Approved"
              : s.status === "rejected"
                ? "Rejected"
                : s.status === "skipped"
                  ? "Skipped"
                  : "Waiting for approval";
          const Icon =
            look === "approved" ? CheckIcon : look === "rejected" ? XIcon : look === "skipped" ? MinusIcon : ClockIcon;
          const last = i === steps.length - 1;
          const r = reminded[s.id];
          return (
            <li
              key={s.id}
              aria-current={current ? "step" : undefined}
              className={cn(blockReset, "relative flex gap-3", !last && "pb-4")}
            >
              {!last ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "absolute left-3 top-6 bottom-0 w-px -translate-x-1/2",
                    s.status === "approved" || s.status === "skipped" ? "bg-pui-success/50" : "bg-pui-border",
                  )}
                />
              ) : null}
              <span aria-hidden="true" className={cn(blockReset, "relative z-[1] grid size-6 shrink-0 place-items-center rounded-full", dot[look])}>
                {current && !reduced ? (
                  <motion.span
                    className={cn(blockReset, "absolute inset-0 rounded-full ring-2 ring-pui-primary")}
                    animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  />
                ) : null}
                <Icon className="size-3.5" />
              </span>
              <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-0.5")}>
                <div className={cn(blockReset, "flex flex-wrap items-baseline gap-x-2")}>
                  <span className={cn(blockReset, "font-medium", unreached && "text-pui-muted-foreground")}>{s.name}</span>
                  {s.role ? <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{s.role}</span> : null}
                </div>
                <span
                  className={cn(
                    blockReset,
                    "text-xs",
                    look === "rejected" ? "text-pui-danger-text" : current ? "text-pui-primary-text" : "text-pui-muted-foreground",
                  )}
                >
                  {statusText}
                  {s.meta && !unreached ? ` · ${s.meta}` : ""}
                </span>
                {s.note && !unreached ? (
                  <p
                    className={cn(
                      blockReset,
                      "mt-1 rounded-pui-md border-l-2 bg-pui-muted/50 px-2.5 py-1.5 text-xs text-pui-foreground",
                      look === "rejected" ? "border-pui-danger" : "border-pui-border",
                    )}
                  >
                    {s.note}
                  </p>
                ) : null}
              </div>
              {current && onRemind ? (
                <button
                  type="button"
                  aria-disabled={r ? true : undefined}
                  aria-label={r === "sent" ? `Reminded ${s.name}` : `Remind ${s.name}`}
                  onClick={() => remind(s.id)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 self-start rounded-pui-md border border-pui-border px-2 text-xs font-medium transition-colors",
                    r ? "cursor-default text-pui-muted-foreground" : "hover:bg-pui-muted",
                  )}
                >
                  {r === "sent" ? <CheckIcon aria-hidden="true" className="size-3.5 text-pui-success-text" /> : <BellIcon aria-hidden="true" className="size-3.5" />}
                  <span aria-live="polite">{r === "sent" ? "Reminded" : r === "sending" ? "Sending…" : "Remind"}</span>
                </button>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
});
