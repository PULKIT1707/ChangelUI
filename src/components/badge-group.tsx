"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type BadgeGroupTone = "primary" | "neutral" | "success" | "warning" | "danger" | "info";

export interface BadgeGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** Short tag inside the pill, e.g. "New". */
  badge: React.ReactNode;
  /** The message. Long text truncates with the full text as a tooltip when it's a string. */
  children: React.ReactNode;
  /** Default "primary". */
  tone?: BadgeGroupTone;
  /** Badge before or after the message. Default "leading". */
  badgePosition?: "leading" | "trailing";
  /** Makes the pill a link. */
  href?: string;
  /** Makes the pill a button (ignored with href). */
  onClick?: () => void;
  /** Shows a dismiss button beside the pill. */
  onDismiss?: () => void;
  /** Default "md". */
  size?: "sm" | "md";
}

const tones: Record<BadgeGroupTone, { pill: string; badge: string }> = {
  primary: { pill: "border-pui-primary/30 bg-pui-primary/8 text-pui-primary-text", badge: "border-pui-primary/30 bg-pui-surface text-pui-primary-text" },
  neutral: { pill: "border-pui-border bg-pui-muted/60 text-pui-foreground", badge: "border-pui-border bg-pui-surface text-pui-foreground" },
  success: { pill: "border-pui-success/30 bg-pui-success/8 text-pui-success-text", badge: "border-pui-success/30 bg-pui-surface text-pui-success-text" },
  warning: { pill: "border-pui-warning/35 bg-pui-warning/10 text-pui-warning-text", badge: "border-pui-warning/35 bg-pui-surface text-pui-warning-text" },
  danger: { pill: "border-pui-danger/30 bg-pui-danger/8 text-pui-danger-text", badge: "border-pui-danger/30 bg-pui-surface text-pui-danger-text" },
  info: { pill: "border-pui-info/30 bg-pui-info/8 text-pui-info-text", badge: "border-pui-info/30 bg-pui-surface text-pui-info-text" },
};

/**
 * Announcement pill for hero sections and app headers: a small tag plus a message in one pill,
 * as a real link or button with an arrow that nudges on hover, truncating long messages with the
 * full text as a tooltip, in six tones, with an optional dismiss that stays outside the link.
 */
export const BadgeGroup = React.forwardRef<HTMLDivElement, BadgeGroupProps>(function BadgeGroup(
  { badge, children, tone = "primary", badgePosition = "leading", href, onClick, onDismiss, size = "md", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [hover, setHover] = React.useState(false);
  const t = tones[tone];
  const interactive = Boolean(href || onClick);
  const sm = size === "sm";

  const badgeEl = (
    <span className={cn("inline-flex shrink-0 items-center rounded-pui-full border font-semibold", sm ? "px-1.5 py-px text-[11px]" : "px-2 py-0.5 text-xs", t.badge)}>
      {badge}
    </span>
  );
  const content = (
    <>
      {badgePosition === "leading" ? badgeEl : null}
      <span title={typeof children === "string" ? children : undefined} className="min-w-0 truncate font-medium">
        {children}
      </span>
      {interactive ? (
        <motion.span
          aria-hidden="true"
          className="inline-flex shrink-0"
          animate={{ x: hover && !reduced ? 2 : 0 }}
          transition={springs.snappy}
        >
          <ChevronRightIcon className={sm ? "size-3.5" : "size-4"} />
        </motion.span>
      ) : null}
      {badgePosition === "trailing" ? badgeEl : null}
    </>
  );
  const pillClass = cn(
    "inline-flex min-w-0 max-w-full items-center rounded-pui-full border no-underline",
    sm ? "h-7 gap-1.5 p-0.5 pr-2 text-xs" : "h-8 gap-2 p-1 pr-3 text-sm",
    badgePosition === "trailing" && (sm ? "pl-2 pr-0.5" : "pl-3 pr-1"),
    t.pill,
    interactive && "cursor-pointer transition-[filter] duration-(--pui-duration-fast) hover:brightness-[0.97] dark:hover:brightness-110",
  );
  const hoverProps = { onPointerEnter: () => setHover(true), onPointerLeave: () => setHover(false), onFocus: () => setHover(true), onBlur: () => setHover(false) };

  return (
    <div ref={ref} data-tone={tone} {...props} className={cn(blockReset, "inline-flex max-w-full items-center gap-1", className)}>
      {href ? (
        <a href={href} {...hoverProps} className={cn(focusRing, pillClass)}>
          {content}
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} {...hoverProps} className={cn(controlReset, focusRing, pillClass)}>
          {content}
        </button>
      ) : (
        <span className={pillClass}>{content}</span>
      )}
      <AnimatePresence>
        {onDismiss ? (
          <motion.button
            key="x"
            type="button"
            aria-label="Dismiss"
            onClick={onDismiss}
            initial={false}
            exit={{ opacity: 0 }}
            className={cn(controlReset, focusRing, "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground hover:bg-pui-muted")}
          >
            <XIcon className="size-3.5" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
