"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useClickOutside } from "../hooks/use-click-outside";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { PlusIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SpeedDialAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Small hint after the label, such as a shortcut ("N") or a count. */
  hint?: string;
  tone?: Tone;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface SpeedDialProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  actions: SpeedDialAction[];
  /** Which way the actions fan out from the button. Default "up". */
  direction?: "up" | "down" | "left" | "right";
  /** "inline" sits in flow; the corners are fixed to the viewport. Default "inline". */
  position?: "inline" | "bottom-right" | "bottom-left";
  /** Labels next to the actions (up and down only). "always" or only while hovering or focusing. Default "always". */
  labels?: "always" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the action after it runs. The dial closes unless you return false. */
  onAction?: (action: SpeedDialAction) => boolean | void;
  /** Accessible name of the main button. Default "Quick actions". */
  label?: string;
  /** Main button icon. Rotates 45° while open, so a plus becomes a close mark. */
  icon?: React.ReactNode;
  tone?: Tone;
  /** Default "md" (56 px main button, 44 px actions). */
  size?: "sm" | "md";
}

const positions = {
  inline: "relative",
  "bottom-right": "fixed right-6 bottom-6 z-40",
  "bottom-left": "fixed bottom-6 left-6 z-40",
} as const;

const listPlacement = {
  up: "absolute bottom-full mb-3 flex flex-col-reverse gap-2.5",
  down: "absolute top-full mt-3 flex flex-col gap-2.5",
  left: "absolute right-full mr-3 flex flex-row-reverse items-center gap-2.5",
  right: "absolute left-full ml-3 flex flex-row items-center gap-2.5",
} as const;

const trigger = { sm: "size-12", md: "size-14" } as const;
const actionSize = { sm: "size-10", md: "size-11" } as const;
// Centers the smaller action circles on the main button's axis.
const inset = { sm: { end: "pr-1", start: "pl-1" }, md: { end: "pr-1.5", start: "pl-1.5" } } as const;
const offsets = { up: { y: 10 }, down: { y: -10 }, left: { x: 10 }, right: { x: -10 } } as const;

/**
 * A floating action button that fans out 3-6 labelled actions with a staggered spring, so a
 * mobile or canvas UI gets one quiet entry point instead of a toolbar. It is a real menu:
 * arrow keys move between actions, Escape and clicks outside close it and focus returns to the button.
 */
export const SpeedDial = React.forwardRef<HTMLDivElement, SpeedDialProps>(function SpeedDial(
  {
    actions,
    direction = "up",
    position = "inline",
    labels = "always",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onAction,
    label = "Quick actions",
    icon,
    tone = "primary",
    size = "md",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: "open" });
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = React.useId();
  const pendingFocus = React.useRef<"first" | "last" | null>(null);
  const vertical = direction === "up" || direction === "down";
  const showLabels = vertical;
  const alignEnd = position !== "bottom-left";

  useClickOutside(rootRef, () => setOpen(false), { enabled: open });

  const enabled = actions.map((a, i) => (a.disabled ? -1 : i)).filter((i) => i >= 0);
  const firstEnabled = enabled[0];
  const lastEnabled = enabled[enabled.length - 1];
  React.useEffect(() => {
    const which = pendingFocus.current;
    if (!open || !which) return;
    pendingFocus.current = null;
    // Opened from the keyboard: the actions mounted in this commit, so focus the first (or last) one.
    const index = which === "first" ? firstEnabled : lastEnabled;
    if (index != null) itemRefs.current[index]?.focus();
  }, [open, firstEnabled, lastEnabled]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const run = (action: SpeedDialAction) => {
    action.onSelect?.();
    if (onAction?.(action) !== false) close(true);
  };

  // Keys that move "outward" from the button follow the fan direction.
  const nextKey = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[direction];
  const prevKey = { up: "ArrowDown", down: "ArrowUp", left: "ArrowRight", right: "ArrowLeft" }[direction];

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    const current = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (current < 0) return;
    const pos = enabled.indexOf(current);
    let target: number | undefined;
    if (event.key === nextKey) target = enabled[(pos + 1) % enabled.length];
    else if (event.key === prevKey) {
      if (pos === 0) {
        event.preventDefault();
        triggerRef.current?.focus();
        return;
      }
      target = enabled[pos - 1];
    } else if (event.key === "Home") target = enabled[0];
    else if (event.key === "End") target = enabled[enabled.length - 1];
    else if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (target != null) {
      event.preventDefault();
      itemRefs.current[target]?.focus();
    }
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === nextKey || event.key === prevKey) {
      event.preventDefault();
      pendingFocus.current = event.key === nextKey ? "first" : "last";
      setOpen(true);
    }
  };

  const stagger = reduced ? 0 : 0.035;

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      data-state={open ? "open" : "closed"}
      data-direction={direction}
      {...props}
      className={cn(blockReset, positions[position], "inline-flex", toneClasses[tone], className)}
    >
      <AnimatePresence initial={false}>
        {open ? (
          <motion.ul
            key="menu"
            id={menuId}
            role="menu"
            aria-label={label}
            aria-orientation={vertical ? "vertical" : "horizontal"}
            onKeyDown={onMenuKeyDown}
            className={cn(listReset, listPlacement[direction], vertical ? (alignEnd ? "right-0 items-end" : "left-0 items-start") : "inset-y-0", vertical ? inset[size][alignEnd ? "end" : "start"] : "", "w-max")}
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              open: { transition: { staggerChildren: stagger } },
              closed: { transition: { staggerChildren: stagger * 0.6, staggerDirection: -1 } },
            }}
          >
            {actions.map((action, i) => (
              <motion.li
                key={action.id}
                role="none"
                className={cn(blockReset, "flex", vertical ? (alignEnd ? "justify-end" : "justify-start") : "")}
                variants={
                  reduced
                    ? { open: { opacity: 1 }, closed: { opacity: 0 } }
                    : {
                        open: { opacity: 1, x: 0, y: 0, scale: 1, transition: springs.bouncy },
                        closed: { opacity: 0, scale: 0.6, ...offsets[direction], transition: { duration: durations.fast, ease: easings.inQuint } },
                      }
                }
              >
                <button
                  ref={(node) => {
                    itemRefs.current[i] = node;
                  }}
                  type="button"
                  role="menuitem"
                  disabled={action.disabled}
                  aria-label={showLabels ? undefined : action.label}
                  title={showLabels ? undefined : action.label}
                  onClick={() => run(action)}
                  className={cn(
                    controlReset,
                    focusRing,
                    "group/action flex cursor-pointer items-center gap-2.5 rounded-pui-full disabled:cursor-not-allowed disabled:opacity-50",
                    vertical && !alignEnd ? "flex-row-reverse" : "flex-row",
                  )}
                >
                  {showLabels ? (
                    <span
                      className={cn(
                        blockReset,
                        "inline-flex items-center gap-2 rounded-pui-md border border-pui-border bg-pui-surface px-2.5 py-1 text-sm font-medium whitespace-nowrap text-pui-surface-foreground shadow-pui-md transition-opacity duration-(--pui-duration-fast)",
                        labels === "hover" ? "opacity-0 group-hover/action:opacity-100 group-focus-visible/action:opacity-100" : "",
                      )}
                    >
                      {action.label}
                      {action.hint ? <span className={cn(blockReset, "text-xs font-normal text-pui-muted-foreground")}>{action.hint}</span> : null}
                    </span>
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      actionSize[size],
                      "inline-flex shrink-0 items-center justify-center rounded-pui-full border border-pui-border bg-pui-surface text-(--pui-tone-text) shadow-pui-md transition-[transform,background-color] duration-(--pui-duration-fast) group-hover/action:scale-105 group-hover/action:bg-pui-muted group-active/action:scale-95 [&_svg]:size-[18px]",
                      toneClasses[action.tone ?? "neutral"],
                    )}
                  >
                    {action.icon}
                  </span>
                </button>
              </motion.li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          controlReset,
          focusRing,
          trigger[size],
          "relative inline-flex cursor-pointer items-center justify-center rounded-pui-full bg-(--pui-tone) text-(--pui-tone-fg) shadow-pui-lg transition-[transform,box-shadow] duration-(--pui-duration-fast) hover:shadow-pui-xl active:scale-95",
        )}
      >
        <motion.span
          aria-hidden="true"
          className={cn(blockReset, "inline-flex [&_svg]:size-6")}
          initial={false}
          animate={{ rotate: open ? 45 : 0 }}
          transition={reduced ? { duration: 0 } : springs.snappy}
        >
          {icon ?? <PlusIcon />}
        </motion.span>
      </button>
    </div>
  );
});
