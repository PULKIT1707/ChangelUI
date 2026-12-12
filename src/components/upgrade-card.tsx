"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { XIcon } from "../lib/icons";
import { durations, easings } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsClient } from "../lib/use-is-client";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface UpgradeUsage {
  used: number;
  limit: number;
  /** e.g. "Storage" or "Seats". Default "Usage". */
  label?: string;
  /** Formats the numbers, e.g. n => `${n} GB`. */
  format?: (n: number) => string;
}

export interface UpgradeCardProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title"> {
  /** Default "Upgrade to Pro" (changes to "You've hit your limit" when usage is full). */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** A meter that turns amber at 80% and red at 100%. */
  usage?: UpgradeUsage;
  /** Trial end date; shows "Trial ends in 5 days" (worked out after mount). */
  trialEndsAt?: Date | string;
  /** Default "Upgrade plan". */
  ctaLabel?: string;
  /** Renders the call to action as a link. */
  href?: string;
  onUpgrade?: () => void;
  /** Show a dismiss button. Default true. */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Remember a dismissal in localStorage under this key and bring the card back after `snoozeDays`. */
  storageKey?: string;
  /** Default 7. */
  snoozeDays?: number;
}

const DAY = 86_400_000;

/**
 * The plan nudge at the bottom of a sidebar: a usage meter that warms from blue to amber to red,
 * a trial countdown, one clear call to action and a dismiss that is remembered for a week (not
 * forever), so the prompt stays helpful instead of nagging.
 */
export const UpgradeCard = React.forwardRef<HTMLDivElement, UpgradeCardProps>(function UpgradeCard(
  {
    title,
    description,
    usage,
    trialEndsAt,
    ctaLabel = "Upgrade plan",
    href,
    onUpgrade,
    dismissible = true,
    onDismiss,
    storageKey,
    snoozeDays = 7,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const client = useIsClient();
  const id = React.useId();
  const [dismissed, setDismissed] = React.useState(false);
  const snoozed = React.useMemo(() => {
    if (!client || !storageKey) return false;
    try {
      const until = Number(window.localStorage.getItem(storageKey));
      return Number.isFinite(until) && until > Date.now();
    } catch {
      return false;
    }
  }, [client, storageKey]);
  const hidden = dismissed || snoozed || (storageKey !== undefined && !client);

  const ratio = usage ? Math.min(1, Math.max(0, usage.used / Math.max(1, usage.limit))) : 0;
  const level = !usage ? "ok" : ratio >= 1 ? "full" : ratio >= 0.8 ? "high" : "ok";
  const fmt = usage?.format ?? ((n: number) => n.toLocaleString("en-US"));
  const daysLeft =
    client && trialEndsAt !== undefined
      ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / DAY))
      : null;
  const heading = title ?? (level === "full" ? "You've hit your limit" : "Upgrade to Pro");
  const body =
    description ??
    (level === "full"
      ? "Upgrade to keep adding without interruptions."
      : level === "high"
        ? "You're close to your plan's limit. Upgrade for more room."
        : "Unlock more space, seats and advanced features.");

  const dismiss = () => {
    setDismissed(true);
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, String(Date.now() + snoozeDays * DAY));
      } catch {
        // Storage can be unavailable (private mode); the card still hides for this session.
      }
    }
    onDismiss?.();
  };

  const ctaClass = cn(
    focusRing,
    "inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-pui-md bg-pui-primary px-3 text-xs font-semibold text-pui-primary-foreground no-underline shadow-pui-xs transition-colors hover:bg-pui-primary/90",
  );

  return (
    <AnimatePresence initial={false}>
      {hidden ? null : (
        <motion.div
          key="card"
          ref={ref}
          role="region"
          aria-labelledby={`${id}-title`}
          data-level={level}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0, y: 8, transition: { duration: durations.base, ease: easings.out } }}
          transition={{ duration: durations.base, ease: easings.out }}
          {...props}
          className={cn(
            blockReset,
            "relative flex flex-col gap-3 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-muted/60 p-4 text-sm text-pui-foreground",
            className,
          )}
        >
          {dismissible ? (
            <button
              type="button"
              aria-label="Dismiss"
              onClick={dismiss}
              className={cn(controlReset, focusRing, "absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-background hover:text-pui-foreground")}
            >
              <XIcon aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
          <div className={cn(blockReset, "flex flex-col gap-1 pr-6")}>
            <p id={`${id}-title`} className={cn(blockReset, "font-semibold")}>
              {heading}
            </p>
            <p className={cn(blockReset, "text-xs leading-relaxed text-pui-muted-foreground")}>{body}</p>
            {daysLeft !== null ? (
              <p className={cn(blockReset, "text-xs font-medium", daysLeft <= 3 ? "text-pui-warning-text" : "text-pui-primary-text")}>
                {daysLeft === 0 ? "Your trial ends today" : `Trial ends in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`}
              </p>
            ) : null}
          </div>
          {usage ? (
            <div className={cn(blockReset, "flex flex-col gap-1.5")}>
              <div className={cn(blockReset, "flex items-baseline justify-between gap-2 text-xs")}>
                <span id={`${id}-meter`} className={cn(blockReset, "text-pui-muted-foreground")}>
                  {usage.label ?? "Usage"}
                </span>
                <span className={cn(blockReset, "font-medium tabular-nums")}>
                  {fmt(usage.used)} of {fmt(usage.limit)}
                </span>
              </div>
              <div
                role="meter"
                aria-labelledby={`${id}-meter`}
                aria-valuemin={0}
                aria-valuemax={usage.limit}
                aria-valuenow={Math.min(usage.used, usage.limit)}
                aria-valuetext={`${fmt(usage.used)} of ${fmt(usage.limit)} used`}
                className={cn(blockReset, "h-1.5 overflow-hidden rounded-pui-full bg-pui-border")}
              >
                <motion.div
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: ratio }}
                  transition={{ duration: durations.slow * 2, ease: easings.out }}
                  className={cn(
                    blockReset,
                    "h-full origin-left rounded-pui-full transition-colors",
                    level === "full" ? "bg-pui-danger" : level === "high" ? "bg-pui-warning" : "bg-pui-primary",
                  )}
                />
              </div>
            </div>
          ) : null}
          {href ? (
            <a href={href} onClick={onUpgrade} className={cn(blockReset, ctaClass)}>
              {ctaLabel}
            </a>
          ) : (
            <button type="button" onClick={onUpgrade} className={cn(controlReset, ctaClass)}>
              {ctaLabel}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
});
