"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { CheckIcon, RotateCcwIcon, ShieldIcon, TriangleAlertIcon, WrenchIcon, XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type ToolApprovalRisk = "read" | "write" | "destructive";
export type ToolApprovalDecision = "pending" | "denied" | "once" | "always";

export interface ToolApprovalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Tool name as the agent calls it, e.g. "send_email". */
  tool: string;
  /** One line on what the call will do. */
  description?: React.ReactNode;
  /** The exact arguments; values are shown as JSON. */
  args?: Readonly<Record<string, unknown>>;
  /** Default "write". Destructive tools can't be always-allowed and use a danger tone. */
  risk?: ToolApprovalRisk;
  /** What "Always allow" covers. Default "this chat". */
  alwaysScope?: string;
  decision?: ToolApprovalDecision;
  defaultDecision?: ToolApprovalDecision;
  onDecisionChange?: (decision: ToolApprovalDecision) => void;
  /** Show Undo on the resolved line. Default true. */
  undoable?: boolean;
}

const riskCopy: Record<ToolApprovalRisk, { label: string; tone: string }> = {
  read: { label: "Read only", tone: "bg-pui-info/12 text-pui-info-text" },
  write: { label: "Makes changes", tone: "bg-pui-warning/14 text-pui-warning-text" },
  destructive: { label: "Destructive", tone: "bg-pui-danger/12 text-pui-danger-text" },
};

function formatValue(v: unknown): string {
  if (typeof v === "string") return JSON.stringify(v);
  try {
    return JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
}

const btn =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-pui-md px-3 text-xs font-medium transition-[background-color,opacity] disabled:cursor-not-allowed disabled:opacity-50";

/**
 * A permission card for AI agents: before a tool runs it shows the tool, how risky it is and the
 * exact arguments, then offers Deny, Allow once or Always allow. Once decided it shrinks to a
 * one-line record with Undo, so the chat keeps a trail of what was allowed.
 */
export const ToolApproval = React.forwardRef<HTMLDivElement, ToolApprovalProps>(function ToolApproval(
  {
    tool,
    description,
    args,
    risk = "write",
    alwaysScope = "this chat",
    decision: decisionProp,
    defaultDecision = "pending",
    onDecisionChange,
    undoable = true,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [decision, setDecision] = useControllableState<ToolApprovalDecision>({
    value: decisionProp,
    defaultValue: defaultDecision,
    onChange: onDecisionChange,
    name: "decision",
  });
  const allowRef = React.useRef<HTMLButtonElement>(null);
  const undoRef = React.useRef<HTMLButtonElement>(null);
  const focusNext = React.useRef<"allow" | "undo" | null>(null);
  React.useEffect(() => {
    const target = focusNext.current === "allow" ? allowRef.current : focusNext.current === "undo" ? undoRef.current : null;
    focusNext.current = null;
    target?.focus();
  }, [decision]);
  const decide = (d: ToolApprovalDecision) => {
    focusNext.current = d === "pending" ? "allow" : undoable ? "undo" : null;
    setDecision(d);
  };
  const entries = args ? Object.entries(args) : [];
  const danger = risk === "destructive";
  const RiskIcon = risk === "read" ? ShieldIcon : TriangleAlertIcon;
  const fade = reduced ? { duration: 0 } : { duration: durations.base, ease: easings.out };
  const resolved = decision !== "pending";
  const resolvedText =
    decision === "denied" ? "Denied" : decision === "once" ? "Allowed once" : `Always allowed for ${alwaysScope}`;
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      data-state={decision}
      data-risk={risk}
      className={cn(
        blockReset,
        "w-full max-w-lg overflow-hidden rounded-pui-lg border bg-pui-surface text-sm text-pui-foreground shadow-pui-sm",
        danger && !resolved ? "border-pui-danger/40" : "border-pui-border",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-center gap-2.5 px-3 py-2.5", !resolved && "border-b border-pui-border")}>
        <span
          aria-hidden="true"
          className={cn(blockReset, "grid size-7 shrink-0 place-items-center rounded-pui-md bg-pui-muted text-pui-muted-foreground")}
        >
          <WrenchIcon className="size-3.5" />
        </span>
        <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col")}>
          <span id={`${id}-title`} className={cn(blockReset, "truncate font-mono text-[13px] font-medium")}>
            {tool}
          </span>
          {resolved ? (
            <span className={cn(blockReset, "text-xs text-pui-muted-foreground")} aria-live="polite">
              {resolvedText}
            </span>
          ) : (
            <span className={cn(blockReset, "text-xs text-pui-muted-foreground")}>Waiting for your approval</span>
          )}
        </div>
        {resolved ? (
          <span
            aria-hidden="true"
            className={cn(
              blockReset,
              "grid size-6 shrink-0 place-items-center rounded-full",
              decision === "denied" ? "bg-pui-danger/12 text-pui-danger-text" : "bg-pui-success/14 text-pui-success-text",
            )}
          >
            {decision === "denied" ? <XIcon className="size-3.5" /> : <CheckIcon className="size-3.5" />}
          </span>
        ) : (
          <span className={cn(blockReset, "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", riskCopy[risk].tone)}>
            <RiskIcon aria-hidden="true" className="size-3" />
            {riskCopy[risk].label}
          </span>
        )}
        {resolved && undoable ? (
          <button
            ref={undoRef}
            type="button"
            onClick={() => decide("pending")}
            className={cn(controlReset, focusRing, btn, "h-7 px-2 text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
          >
            <RotateCcwIcon aria-hidden="true" className="size-3.5" />
            Undo
          </button>
        ) : null}
      </div>
      <AnimatePresence initial={false}>
        {!resolved ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={fade}
            className={cn(blockReset, "overflow-hidden")}
          >
            <div className={cn(blockReset, "flex flex-col gap-3 p-3")}>
              {description ? <p className={cn(blockReset, "text-sm text-pui-foreground")}>{description}</p> : null}
              {entries.length ? (
                <dl
                  aria-label="Arguments"
                  className={cn(
                    blockReset,
                    "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-pui-md border border-pui-border bg-pui-muted/50 p-2.5 font-mono text-xs",
                  )}
                >
                  {entries.map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt className={cn(blockReset, "text-pui-muted-foreground")}>{k}</dt>
                      <dd className={cn(blockReset, "break-words text-pui-foreground")}>{formatValue(v)}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              ) : null}
              <div className={cn(blockReset, "flex flex-wrap items-center justify-end gap-2")}>
                <button
                  type="button"
                  onClick={() => decide("denied")}
                  className={cn(controlReset, focusRing, btn, "border border-pui-border bg-pui-surface hover:bg-pui-muted")}
                >
                  Deny
                </button>
                {!danger ? (
                  <button
                    type="button"
                    onClick={() => decide("always")}
                    className={cn(controlReset, focusRing, btn, "border border-pui-border bg-pui-surface hover:bg-pui-muted")}
                  >
                    Always allow for {alwaysScope}
                  </button>
                ) : null}
                <button
                  ref={allowRef}
                  type="button"
                  onClick={() => decide("once")}
                  className={cn(
                    controlReset,
                    focusRing,
                    btn,
                    "hover:opacity-90",
                    danger ? "bg-pui-danger text-pui-danger-foreground" : "bg-pui-primary text-pui-primary-foreground",
                  )}
                >
                  {danger ? "Run once" : "Allow once"}
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
