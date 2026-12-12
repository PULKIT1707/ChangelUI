"use client";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type PanInfo } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type SwipeActionTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";
export interface SwipeAction {
  id: string;
  label: string;
  /** Decorative icon shown above the label. */
  icon?: React.ReactNode;
  /** Background of the action. Default "neutral". */
  tone?: SwipeActionTone;
}
export type SwipeSide = "leading" | "trailing";
export interface SwipeActionsProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children"> {
  /** The row content that slides. */
  children: React.ReactNode;
  /** Revealed by swiping right (or ArrowRight). The first one runs on a full swipe. */
  leading?: SwipeAction[];
  /** Revealed by swiping left (or ArrowLeft). The first one runs on a full swipe. */
  trailing?: SwipeAction[];
  /** Called when an action runs, from a tap, a key or a full swipe. */
  onAction?: (id: string, side: SwipeSide) => void;
  /** Run the first action when the row is dragged past `fullSwipeRatio` of its width. Default true. */
  fullSwipe?: boolean;
  /** Share of the row width that arms a full swipe. Default 0.55. */
  fullSwipeRatio?: number;
  /** Width of each action in px. Default 76. */
  actionWidth?: number;
  /** Close the row after an action runs. Default true. */
  closeOnAction?: boolean;
  /** Turn swiping and the key shortcuts off. */
  disabled?: boolean;
  /** Screen reader hint read on the row. */
  hintLabel?: string;
}
const toneClasses: Record<SwipeActionTone, string> = {
  neutral: "bg-pui-muted-foreground text-pui-background",
  primary: "bg-pui-primary text-pui-primary-foreground",
  success: "bg-pui-success text-pui-success-foreground",
  warning: "bg-pui-warning text-pui-warning-foreground",
  danger: "bg-pui-danger text-pui-danger-foreground",
  info: "bg-pui-info text-pui-info-foreground",
};
/** List row with swipe-to-reveal actions, full-swipe commit and an arrow-key path for keyboards. */
export const SwipeActions = React.forwardRef<HTMLDivElement, SwipeActionsProps>(function SwipeActions(
  {
    children,
    leading = [],
    trailing = [],
    onAction,
    fullSwipe = true,
    fullSwipeRatio = 0.55,
    actionWidth = 76,
    closeOnAction = true,
    disabled = false,
    hintLabel = "Arrow keys show row actions",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rowRef = React.useRef<HTMLDivElement>(null);
  const hintId = React.useId();
  const x = useMotionValue(0);
  const [open, setOpen] = React.useState<SwipeSide | null>(null);
  const [armed, setArmed] = React.useState<SwipeSide | null>(null);
  const leadingWidth = leading.length * actionWidth;
  const trailingWidth = trailing.length * actionWidth;
  const leadW = useTransform(x, (v) => Math.max(0, v));
  const trailW = useTransform(x, (v) => Math.max(0, -v));
  const widthOf = () => rootRef.current?.offsetWidth ?? 320;
  useMotionValueEvent(x, "change", (v) => {
    if (!fullSwipe) return;
    const limit = widthOf() * fullSwipeRatio;
    const next: SwipeSide | null = v > limit && leading.length ? "leading" : v < -limit && trailing.length ? "trailing" : null;
    setArmed((prev) => (prev === next ? prev : next));
  });
  const settle = React.useCallback(
    (to: number) => {
      animate(x, to, reduced ? { duration: 0 } : springs.snappy);
    },
    [reduced, x],
  );
  const show = (side: SwipeSide | null) => {
    setOpen(side);
    settle(side === "leading" ? leadingWidth : side === "trailing" ? -trailingWidth : 0);
  };
  const run = (action: SwipeAction, side: SwipeSide, viaFullSwipe = false) => {
    onAction?.(action.id, side);
    if (!closeOnAction) return;
    if (viaFullSwipe && !reduced) {
      const out = side === "leading" ? widthOf() : -widthOf();
      void animate(x, out, { duration: durations.fast, ease: easings.out }).then(() => {
        setOpen(null);
        settle(0);
      });
      return;
    }
    show(null);
    rowRef.current?.focus();
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const v = x.get();
    if (armed) {
      const list = armed === "leading" ? leading : trailing;
      const first = list[0];
      setArmed(null);
      if (first) {
        run(first, armed, true);
        return;
      }
    }
    // Project a flick a little forward so a quick swipe opens even when short.
    const projected = v + info.velocity.x * 0.15;
    if (projected > leadingWidth / 2 && leading.length) show("leading");
    else if (projected < -trailingWidth / 2 && trailing.length) show("trailing");
    else show(null);
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.target !== rowRef.current) return;
    const focusFirst = (side: SwipeSide) =>
      window.requestAnimationFrame(() =>
        rootRef.current?.querySelector<HTMLButtonElement>(`[data-side="${side}"] button`)?.focus(),
      );
    if (event.key === "ArrowLeft" && trailing.length) {
      event.preventDefault();
      if (open === "leading") show(null);
      else {
        show("trailing");
        focusFirst("trailing");
      }
    } else if (event.key === "ArrowRight" && leading.length) {
      event.preventDefault();
      if (open === "trailing") show(null);
      else {
        show("leading");
        focusFirst("leading");
      }
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      show(null);
    }
  };
  const onActionsKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      show(null);
      rowRef.current?.focus();
    }
  };
  const renderSide = (side: SwipeSide, list: SwipeAction[]) => {
    if (!list.length) return null;
    const visible = open === side;
    return (
      <motion.div
        data-side={side}
        aria-hidden={visible ? undefined : true}
        onKeyDown={onActionsKeyDown}
        style={{ width: side === "leading" ? leadW : trailW }}
        className={cn(
          blockReset,
          "absolute inset-y-0 flex overflow-hidden",
          side === "leading" ? "left-0 flex-row" : "right-0 flex-row-reverse",
        )}
      >
        {list.map((action, i) => {
          const grow = armed === side && i === 0;
          return (
            <button
              key={action.id}
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => run(action, side)}
              style={{ minWidth: actionWidth }}
              className={cn(
                controlReset,
                "flex cursor-pointer flex-col items-center justify-center gap-1 px-2 text-xs font-medium transition-[flex-grow] duration-(--pui-duration-base) ease-pui-out",
                grow ? "grow" : "grow-0",
                toneClasses[action.tone ?? "neutral"],
                focusRing,
                "focus-visible:-outline-offset-4",
              )}
            >
              {action.icon ? (
                <span aria-hidden="true" className={cn(blockReset, "flex size-5 items-center justify-center")}>
                  {action.icon}
                </span>
              ) : null}
              <span className={cn(blockReset, "whitespace-nowrap")}>{action.label}</span>
            </button>
          );
        })}
      </motion.div>
    );
  };
  return (
    <div
      ref={mergeRefs(ref, rootRef)}
      data-state={open ?? "closed"}
      data-armed={armed ?? undefined}
      {...props}
      className={cn(blockReset, "relative isolate overflow-hidden bg-pui-muted", className)}
    >
      {renderSide("leading", leading)}
      {renderSide("trailing", trailing)}
      <motion.div
        ref={rowRef}
        tabIndex={disabled ? undefined : 0}
        aria-describedby={disabled ? undefined : hintId}
        onKeyDown={onKeyDown}
        drag={disabled ? false : "x"}
        dragDirectionLock
        dragMomentum={false}
        dragElastic={0.08}
        dragConstraints={{ left: trailing.length ? -10000 : 0, right: leading.length ? 10000 : 0 }}
        onDragEnd={onDragEnd}
        style={{ x, touchAction: "pan-y" }}
        className={cn(
          blockReset,
          "relative z-10 cursor-grab bg-pui-background active:cursor-grabbing",
          focusRing,
          "focus-visible:-outline-offset-2",
        )}
      >
        {children}
      </motion.div>
      {disabled ? null : (
        <span id={hintId} className={cn(blockReset, "sr-only")}>
          {hintLabel}
        </span>
      )}
    </div>
  );
});
