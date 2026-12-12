"use client";
import { animate, motion, useMotionValue } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { durations, springs } from "../lib/motion";
import { Portal } from "../lib/portal";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useIsomorphicLayoutEffect, useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface SelectionToolbarDetail {
  /** The selected text. */
  text: string;
  /** A copy of the selected range. */
  range: Range;
  /** Hides the toolbar and clears the selection. Runs after onSelect unless the action sets keepOpen. */
  close: () => void;
}

export interface SelectionToolbarAction {
  id: string;
  /** Accessible name; also shown when there is no icon or showLabel is set. */
  label: string;
  icon?: React.ReactNode;
  /** Show the label next to the icon. Default false. */
  showLabel?: boolean;
  /** Keep the toolbar and the selection after the action runs. Default false. */
  keepOpen?: boolean;
  disabled?: boolean;
  onSelect: (detail: SelectionToolbarDetail) => void;
}

export interface SelectionToolbarProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "onSelect"> {
  /** Buttons shown above the selected text. */
  actions: readonly SelectionToolbarAction[];
  /** Accessible name of the toolbar. Default "Selection actions". */
  label?: string;
  /** Fewest non-space characters that open the toolbar. Default 1. */
  minLength?: number;
  /** Preferred side; flips when there is no room. Default "top". */
  side?: "top" | "bottom";
  /** Gap between the text and the toolbar in px. Default 10. */
  offset?: number;
  /** Never open. */
  disabled?: boolean;
  /** Said once when the toolbar appears. false stays silent. Default "Selection actions available. Press Alt+F10 to reach them." */
  announce?: string | false;
  /** The tracked selection text, or null when it is cleared or leaves the region. */
  onSelectionChange?: (text: string | null) => void;
  /** Extra classes for the floating toolbar. */
  toolbarClassName?: string;
}

interface Snapshot {
  text: string;
  top: number;
  bottom: number;
  left: number;
  width: number;
}

const EDGE = 8;
const DEFAULT_ANNOUNCE = "Selection actions available. Press Alt+F10 to reach them.";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Select text inside the wrapped region and a small toolbar springs up above it: quote, comment,
 * copy a link to the passage or any custom action, without copying text into another tool. It
 * glides between selections, follows the text while the page scrolls, flips below when there is no
 * room and hides while a new drag is in progress. Keyboard users reach it with Alt+F10 after a
 * Shift+arrow selection, move with the arrow keys and leave with Escape, which restores the selection.
 */
export const SelectionToolbar = React.forwardRef<HTMLDivElement, SelectionToolbarProps>(function SelectionToolbar(
  {
    actions,
    label = "Selection actions",
    minLength = 1,
    side = "top",
    offset = 10,
    disabled = false,
    announce = DEFAULT_ANNOUNCE,
    onSelectionChange,
    toolbarClassName,
    className,
    children,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const rangeRef = React.useRef<Range | null>(null);
  const pointerDown = React.useRef(false);
  const focusInside = React.useRef(false);
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const glide = React.useRef(false);
  const wasVisible = React.useRef(false);
  const [snap, setSnap] = React.useState<Snapshot | null>(null);
  const [dismissed, setDismissed] = React.useState<string | null>(null);
  const [placement, setPlacement] = React.useState<"top" | "bottom">(side);
  const [arrowX, setArrowX] = React.useState(0);
  const [shown, setShown] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [message, setMessage] = React.useState("");
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const setRoot = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);

  const viewport = () => ({ w: document.documentElement.clientWidth || window.innerWidth, h: window.innerHeight });
  const onScreen = snap !== null && typeof window !== "undefined" && snap.bottom > 0 && snap.top < viewport().h;
  const open = snap !== null && !disabled && dismissed !== snap.text && actions.length > 0;
  const visible = open && onScreen;

  const clear = React.useCallback(() => {
    rangeRef.current = null;
    setSnap(null);
    setDismissed(null);
  }, []);

  const measure = React.useCallback((range: Range, text: string): Snapshot | null => {
    if (typeof range.getBoundingClientRect !== "function") return null;
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return { text, top: rect.top, bottom: rect.bottom, left: rect.left, width: rect.width };
  }, []);

  const evaluate = React.useCallback(() => {
    const root = rootRef.current;
    if (!root || focusInside.current) return;
    const selection = document.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return clear();
    const range = selection.getRangeAt(0);
    if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return clear();
    const text = selection.toString();
    if (text.replace(/\s+/g, "").length < Math.max(1, minLength)) return clear();
    const next = measure(range, text);
    if (!next) return clear();
    rangeRef.current = range.cloneRange();
    glide.current = true;
    setSnap((prev) =>
      prev && prev.text === next.text && prev.top === next.top && prev.left === next.left && prev.width === next.width ? prev : next,
    );
  }, [clear, measure, minLength]);

  // Selection tracking: debounced while the keyboard extends it, deferred until a drag ends.
  React.useEffect(() => {
    if (disabled) return;
    let timer = 0;
    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(evaluate, delay);
    };
    const onSelection = () => {
      if (!pointerDown.current) schedule(90);
    };
    const onDown = (event: PointerEvent) => {
      if (barRef.current?.contains(event.target as Node)) return;
      pointerDown.current = true;
      clear();
    };
    const onUp = () => {
      if (!pointerDown.current) return;
      pointerDown.current = false;
      schedule(10);
    };
    document.addEventListener("selectionchange", onSelection);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onUp, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("selectionchange", onSelection);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onUp, true);
    };
  }, [disabled, evaluate, clear]);

  // Follow the text through scrolling and resizing without the glide.
  const hasSnap = snap !== null;
  React.useEffect(() => {
    if (!hasSnap) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = rangeRef.current;
      if (!range) return;
      setSnap((prev) => {
        if (!prev) return prev;
        const next = measure(range, prev.text);
        if (!next) return prev;
        glide.current = false;
        return next.top === prev.top && next.left === prev.left && next.width === prev.width ? prev : next;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [hasSnap, measure]);

  // Place the toolbar: centered on the selection, clamped to the viewport, flipped when needed.
  useIsomorphicLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || !snap || !open) return;
    const { w, h } = viewport();
    const bw = bar.offsetWidth;
    const bh = bar.offsetHeight;
    const center = snap.left + snap.width / 2;
    const left = clamp(center - bw / 2, EDGE, w - bw - EDGE);
    const above = snap.top - bh - offset;
    const below = snap.bottom + offset;
    let where: "top" | "bottom" = side;
    if (side === "top" && above < EDGE && below + bh <= h - EDGE) where = "bottom";
    if (side === "bottom" && below + bh > h - EDGE && above >= EDGE) where = "top";
    const top = clamp(where === "top" ? above : below, EDGE, h - bh - EDGE);
    setPlacement(where);
    setArrowX(clamp(center - left, 14, bw - 14));
    if (wasVisible.current && glide.current && !reduced) {
      animate(x, left, springs.snappy);
      animate(y, top, springs.snappy);
    } else {
      x.set(left);
      y.set(top);
    }
    glide.current = false;
  }, [snap, open, side, offset, reduced, x, y]);

  React.useEffect(() => {
    if (visible && !wasVisible.current) {
      setActive(0);
      if (announce) setMessage((prev) => (prev === announce ? `${announce}\u00a0` : announce));
    }
    wasVisible.current = visible;
  }, [visible, announce]);

  const selectionChange = useLatestRef(onSelectionChange);
  const trackedText = open ? (snap?.text ?? null) : null;
  React.useEffect(() => {
    selectionChange.current?.(trackedText);
  }, [trackedText, selectionChange]);

  const buttons = () => Array.from(barRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);

  const focusToolbar = React.useCallback(() => {
    const first = buttons()[0];
    if (!first) return;
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    focusInside.current = true;
    first.focus();
  }, []);

  // Alt+F10 moves focus into the toolbar; Escape outside it dismisses it for this selection.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && event.key === "F10") {
        event.preventDefault();
        focusToolbar();
      } else if (event.key === "Escape" && !barRef.current?.contains(document.activeElement) && snap) {
        setDismissed(snap.text);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, snap, focusToolbar]);

  const leaveToolbar = (restore: boolean) => {
    focusInside.current = false;
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target && target.isConnected) target.focus({ preventScroll: true });
    if (restore && rangeRef.current) {
      const selection = document.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(rangeRef.current);
    }
  };

  const close = () => {
    const inside = barRef.current?.contains(document.activeElement) ?? false;
    if (inside) leaveToolbar(false);
    clear();
    document.getSelection()?.removeAllRanges();
  };

  const run = (action: SelectionToolbarAction) => {
    const range = rangeRef.current;
    if (!range || !snap || action.disabled) return;
    let closed = false;
    const done = () => {
      if (closed) return;
      closed = true;
      close();
    };
    action.onSelect({ text: snap.text, range: range.cloneRange(), close: done });
    if (!action.keepOpen) done();
  };

  const onToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const list = buttons();
    const index = list.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % list.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + list.length) % list.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = list.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (snap) setDismissed(snap.text);
      leaveToolbar(true);
      return;
    } else return;
    event.preventDefault();
    list[next]?.focus();
  };

  return (
    <div ref={setRoot} data-pui-selection-region="" data-state={visible ? "open" : "closed"} {...props} className={cn(blockReset, "relative", className)}>
      {children}
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
      <Portal>
        <motion.div
          ref={barRef}
          role="toolbar"
          aria-label={label}
          aria-orientation="horizontal"
          aria-hidden={visible ? undefined : true}
          data-pui-selection-toolbar=""
          data-state={visible ? "open" : "closed"}
          data-side={placement}
          initial={false}
          animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduced ? 1 : 0.92 }}
          transition={reduced ? { duration: durations.fast } : springs.snappy}
          onAnimationStart={() => {
            if (visible) setShown(true);
          }}
          onAnimationComplete={() => {
            if (!visible) setShown(false);
          }}
          onPointerDown={(event) => event.preventDefault()}
          onKeyDown={onToolbarKeyDown}
          onFocus={() => {
            focusInside.current = true;
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              focusInside.current = false;
              returnFocus.current = null;
            }
          }}
          style={{
            x,
            y,
            visibility: visible || shown ? "visible" : "hidden",
            originY: placement === "top" ? 1 : 0,
            originX: 0.5,
          }}
          className={cn(
            blockReset,
            "fixed top-0 left-0 z-(--pui-z-popover) flex items-center gap-0.5 rounded-pui-full bg-pui-foreground p-1 text-pui-background shadow-pui-lg",
            !visible && "pointer-events-none",
            toolbarClassName,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(blockReset, "pointer-events-none absolute block size-2.5 rotate-45 rounded-[2px] bg-pui-foreground", placement === "top" ? "-bottom-1" : "-top-1")}
            style={{ left: arrowX - 5 }}
          />
          {actions.map((action, i) => {
            const withLabel = action.showLabel || !action.icon;
            return (
              <button
                key={action.id}
                type="button"
                tabIndex={visible && i === active ? 0 : -1}
                disabled={action.disabled}
                aria-label={withLabel ? undefined : action.label}
                title={withLabel ? undefined : action.label}
                data-action={action.id}
                onFocus={() => setActive(i)}
                onClick={() => run(action)}
                className={cn(
                  controlReset,
                  focusRing,
                  "relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-pui-full text-xs font-medium whitespace-nowrap text-pui-background/80 transition-colors duration-(--pui-duration-fast) hover:bg-pui-background/14 hover:text-pui-background disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4",
                  withLabel ? "px-3" : "w-8",
                  withLabel && action.icon ? "ps-2.5" : undefined,
                )}
              >
                {action.icon}
                {withLabel ? <span className={cn(blockReset)}>{action.label}</span> : null}
              </button>
            );
          })}
        </motion.div>
      </Portal>
    </div>
  );
});
