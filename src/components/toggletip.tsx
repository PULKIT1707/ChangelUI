"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { InfoIcon } from "../lib/icons";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { Align, Side } from "../lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ToggletipAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface ToggletipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title" | "content"> {
  /** The explanation shown in the bubble. */
  content: React.ReactNode;
  /** Optional bold first line. */
  title?: React.ReactNode;
  /** Accessible name of the trigger. Default "More information". */
  label?: string;
  /** A link or button at the bottom, e.g. "Learn more". */
  action?: ToggletipAction;
  /** Default "top". */
  side?: Side;
  /** Default "center". */
  align?: Align;
  /** Trigger color: "neutral" (muted) or "info". Default "neutral". */
  tone?: "neutral" | "info";
  /** Icon size: 14px or 16px. Default "md". */
  size?: "sm" | "md";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * The small "i" next to a field label, done right: it opens on click or Enter instead of hover, so it
 * works on touch and with screen readers, holds rich content with an optional "Learn more" action,
 * closes on Escape or an outside click and hands focus back to the icon.
 */
export const Toggletip = React.forwardRef<HTMLButtonElement, ToggletipProps>(function Toggletip(
  {
    content,
    title,
    label = "More information",
    action,
    side = "top",
    align = "center",
    tone = "neutral",
    size = "md",
    open,
    defaultOpen,
    onOpenChange,
    children,
    className,
    ...props
  },
  ref,
) {
  const titleId = React.useId();
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger
        ref={ref}
        aria-label={children ? undefined : label}
        data-tone={tone}
        data-size={size}
        {...props}
        className={cn(
          controlReset,
          focusRing,
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-pui-full align-middle transition-colors duration-(--pui-duration-fast)",
          children ? "px-0.5 underline decoration-dotted underline-offset-4" : size === "sm" ? "size-5" : "size-6",
          tone === "info"
            ? "text-pui-info-text hover:bg-pui-info/10 data-[state=open]:bg-pui-info/15"
            : "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground data-[state=open]:bg-pui-muted data-[state=open]:text-pui-foreground",
          className,
        )}
      >
        {children ?? <InfoIcon aria-hidden="true" className={size === "sm" ? "size-3.5" : "size-4"} />}
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={6}
        arrow
        initialFocus="content"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        className="w-64 p-3 text-xs leading-relaxed"
      >
        {title ? (
          <p id={titleId} className={cn(blockReset, "mb-1 text-sm font-semibold text-pui-foreground")}>
            {title}
          </p>
        ) : null}
        <div className={cn(blockReset, "text-pui-muted-foreground")}>{content}</div>
        {action ? (
          action.href ? (
            <a
              href={action.href}
              onClick={action.onClick}
              className={cn(blockReset, focusRing, "mt-2 inline-flex rounded-pui-sm text-xs font-medium text-pui-primary-text underline-offset-4 hover:underline")}
            >
              {action.label}
            </a>
          ) : (
            <button
              type="button"
              onClick={action.onClick}
              className={cn(controlReset, focusRing, "mt-2 inline-flex cursor-pointer rounded-pui-sm text-xs font-medium text-pui-primary-text underline-offset-4 hover:underline")}
            >
              {action.label}
            </button>
          )
        ) : null}
      </PopoverContent>
    </Popover>
  );
});
