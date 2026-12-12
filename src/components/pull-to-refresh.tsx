"use client";
import { animate, AnimatePresence, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { ArrowUpIcon, CheckIcon, RotateCwIcon, XIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export type PullToRefreshState = "idle" | "pulling" | "armed" | "refreshing" | "done" | "error";

export interface PullToRefreshLabels {
  /** Default "Pull to refresh". */
  pull: string;
  /** Default "Release to refresh". */
  release: string;
  /** Default "Refreshing…". */
  refreshing: string;
  /** Default "Up to date". */
  done: string;
  /** Default "Couldn't refresh". */
  error: string;
  /** Name of the refresh buttons. Default "Refresh". */
  refresh: string;
  /** Prefix of the last-updated line. Default "Updated". */
  updated: string;
  /** Default "just now". */
  justNow: string;
}

export interface PullToRefreshProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "onRefresh"> {
  /**
   * Called on release past the threshold or from a refresh button. Return a promise to hold the
   * spinner until it settles: resolve with a string ("3 new messages") to show it instead of the
   * done label; a rejection shows the error state.
   */
  onRefresh: () => unknown;
  /** Pull distance in px that arms the refresh. Default 72. */
  threshold?: number;
  /** Most the content travels in px, however far the finger goes. Default 132. */
  max?: number;
  disabled?: boolean;
  /** Also pull with a mouse drag (handy on desktop and in demos). Touch always works. Default false. */
  mouse?: boolean;
  /** When the content was last loaded; shown under the label while pulling ("Updated 4 minutes ago"). */
  lastUpdated?: string | number | Date;
  /** ms the done or error state shows before the indicator tucks away. Default 900. */
  doneDuration?: number;
  /** Indicator accent. Default "primary". */
  tone?: Tone;
  /** Class of the scrolling element that holds the children. */
  viewportClassName?: string;
  /** BCP 47 tag for the last-updated time. Default "en-US". */
  locale?: string;
  labels?: Partial<PullToRefreshLabels>;
}

const DEFAULT_LABELS: PullToRefreshLabels = {
  pull: "Pull to refresh",
  release: "Release to refresh",
  refreshing: "Refreshing…",
  done: "Up to date",
  error: "Couldn't refresh",
  refresh: "Refresh",
  updated: "Updated",
  justNow: "just now",
};

/** Finger travel per px of content travel below the threshold; beyond it the pull approaches `max`. */
const DRAG = 0.62;
const SKIP_TARGETS = "input, textarea, select, [contenteditable=''], [contenteditable='true'], [draggable='true']";

interface PullContextValue {
  state: PullToRefreshState;
  disabled: boolean;
  label: string;
  refresh: () => void;
  register: () => () => void;
}
const PullContext = React.createContext<PullContextValue | null>(null);

function toTime(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

function ago(ms: number, locale: string, justNow: string): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return justNow;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  return rtf.format(-Math.floor(hours / 24), "day");
}

/**
 * Pull-to-refresh for a scrolling feed. At the top of the list a downward drag stretches the content
 * with rubber-band resistance; an arrow fills a ring as you pull and flips once a release would
 * refresh, then the ring spins until `onRefresh` settles and a check (or an error) shows before the
 * indicator tucks away. Keyboard and desktop users get a refresh button: drop a
 * `PullToRefreshTrigger` anywhere inside, or use the built-in one that appears on keyboard focus.
 */
export const PullToRefresh = React.forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  {
    onRefresh,
    threshold = 72,
    max = 132,
    disabled = false,
    mouse = false,
    lastUpdated,
    doneDuration = 900,
    tone = "primary",
    viewportClassName,
    locale = "en-US",
    labels,
    className,
    children,
    ...props
  },
  ref,
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const now = useMinuteClock();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<PullToRefreshState>("idle");
  const stateRef = React.useRef<PullToRefreshState>("idle");
  const [message, setMessage] = React.useState("");
  const [result, setResult] = React.useState<string | null>(null);
  const [triggers, setTriggers] = React.useState(0);
  const pull = useMotionValue(0);
  const controls = React.useRef<AnimationPlaybackControls | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const gestureCleanup = React.useRef<(() => void) | null>(null);
  const top = Math.max(threshold + 1, max);
  const hold = Math.round(threshold * 0.8);
  const progress = useTransform(pull, [0, threshold], [0, 1], { clamp: true });
  const opacity = useTransform(pull, [0, threshold * 0.45], [0, 1], { clamp: true });
  const scale = useTransform(pull, [0, threshold], [0.7, 1], { clamp: true });
  const latest = useLatestRef({ onRefresh, disabled, reduced, doneDuration, threshold, top, hold, text });

  const setPhase = React.useCallback((next: PullToRefreshState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const announce = React.useCallback((value: string) => {
    setMessage((prev) => (prev === value ? `${value}\u00a0` : value));
  }, []);

  const settle = React.useCallback(
    (to: number, onComplete?: () => void) => {
      controls.current?.stop();
      const transition = latest.current.reduced ? { duration: durations.fast, ease: easings.out } : to === 0 ? springs.smooth : springs.snappy;
      controls.current = animate(pull, to, { ...transition, onComplete });
    },
    [latest, pull],
  );

  React.useEffect(
    () => () => {
      controls.current?.stop();
      clearTimeout(timer.current);
      gestureCleanup.current?.();
    },
    [],
  );

  const refresh = React.useCallback(() => {
    const { disabled: off, onRefresh: run, doneDuration: wait, hold: at, text: words } = latest.current;
    const s = stateRef.current;
    if (off || s === "refreshing" || s === "done" || s === "error") return;
    clearTimeout(timer.current);
    setPhase("refreshing");
    announce(words.refreshing);
    settle(at);
    const finish = (outcome: "done" | "error", note?: string) => {
      if (stateRef.current !== "refreshing") return;
      setResult(note ?? null);
      setPhase(outcome);
      announce(note ?? (outcome === "done" ? latest.current.text.done : latest.current.text.error));
      timer.current = setTimeout(
        () => {
          settle(0, () => {
            if (stateRef.current === outcome) setPhase("idle");
          });
        },
        outcome === "done" ? wait : wait * 1.8,
      );
    };
    let result: unknown;
    try {
      result = run();
    } catch {
      finish("error");
      return;
    }
    Promise.resolve(result).then(
      (value) => finish("done", typeof value === "string" && value !== "" ? value : undefined),
      () => finish("error"),
    );
  }, [announce, latest, setPhase, settle]);

  // Gesture core shared by touch and mouse. `begin` only runs from the idle state at the very top.
  const gesture = useLatestRef({
    canArm: () => {
      const viewport = viewportRef.current;
      const root = rootRef.current;
      if (!viewport || !root || latest.current.disabled || stateRef.current !== "idle") return false;
      return viewport.scrollTop <= 0 && root.getBoundingClientRect().top >= -1;
    },
    begin: () => {
      controls.current?.stop();
      setPhase("pulling");
    },
    move: (distance: number, haptic: boolean) => {
      const { threshold: t, top: m } = latest.current;
      const r = Math.max(0, distance) * DRAG;
      const value = r <= t ? r : t + (m - t) * (1 - Math.exp(-(r - t) / (m - t)));
      pull.set(value);
      const armed = value >= t;
      const current = stateRef.current;
      if (armed && current === "pulling") {
        setPhase("armed");
        if (haptic && typeof navigator !== "undefined") navigator.vibrate?.(8);
      } else if (!armed && current === "armed") setPhase("pulling");
    },
    end: () => {
      if (stateRef.current === "armed") refresh();
      else if (stateRef.current === "pulling") {
        setPhase("idle");
        settle(0);
      }
    },
  });

  // Touch: non-passive so the native overscroll (and the browser's own page refresh) stays out of the way.
  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let armed = false;
    let pulling = false;
    const onStart = (event: TouchEvent) => {
      const t = event.touches[0];
      armed = event.touches.length === 1 && t !== undefined && gesture.current.canArm();
      pulling = false;
      if (t) {
        startX = t.clientX;
        startY = t.clientY;
      }
    };
    const onMove = (event: TouchEvent) => {
      if (!armed) return;
      const t = event.touches[0];
      if (!t || event.touches.length !== 1) {
        armed = false;
        return;
      }
      const dy = t.clientY - startY;
      const dx = t.clientX - startX;
      if (!pulling) {
        if (dy <= 0 || Math.abs(dx) > dy || el.scrollTop > 0) {
          armed = dy === 0 && dx === 0;
          return;
        }
        pulling = true;
        gesture.current.begin();
      }
      if (event.cancelable) event.preventDefault();
      gesture.current.move(dy, true);
    };
    const onEnd = () => {
      if (pulling) gesture.current.end();
      armed = false;
      pulling = false;
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [gesture]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!mouse || event.defaultPrevented || event.pointerType !== "mouse" || event.button !== 0) return;
    if ((event.target as Element).closest?.(SKIP_TARGETS) || !gesture.current.canArm()) return;
    const viewport = event.currentTarget;
    const startY = event.clientY;
    let pulling = false;
    const onMove = (e: PointerEvent) => {
      const dy = e.clientY - startY;
      if (!pulling) {
        if (dy < -6) cleanup();
        if (dy < 6) return;
        pulling = true;
        gesture.current.begin();
        window.getSelection?.()?.removeAllRanges();
        viewport.style.userSelect = "none";
      }
      e.preventDefault();
      gesture.current.move(dy - 6, false);
    };
    const onUp = () => {
      cleanup();
      if (!pulling) return;
      gesture.current.end();
      // The drag ended on whatever was under the pointer; do not let it count as a click.
      const block = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
      };
      window.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", block, true), 0);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      viewport.style.userSelect = "";
      gestureCleanup.current = null;
    };
    gestureCleanup.current?.();
    gestureCleanup.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const register = React.useCallback(() => {
    setTriggers((n) => n + 1);
    return () => setTriggers((n) => n - 1);
  }, []);
  const context = React.useMemo<PullContextValue>(() => ({ state, disabled, label: text.refresh, refresh, register }), [state, disabled, text.refresh, refresh, register]);

  const updatedAt = toTime(lastUpdated);
  const sub = updatedAt !== null && now !== null && (state === "idle" || state === "pulling" || state === "armed") ? `${text.updated} ${ago(Math.max(0, now - updatedAt), locale, text.justNow)}` : null;
  const label = state === "armed" ? text.release : state === "refreshing" ? text.refreshing : state === "done" ? (result ?? text.done) : state === "error" ? text.error : text.pull;
  const glyph = state === "refreshing" ? "spin" : state === "done" ? "done" : state === "error" ? "error" : "arrow";
  const swap = reduced ? { duration: durations.fast } : springs.snappy;
  const swapFrom = reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 };

  return (
    <PullContext.Provider value={context}>
      <div
        ref={mergeRefs(ref, rootRef)}
        data-state={state}
        data-tone={tone}
        {...props}
        className={cn(blockReset, "relative isolate flex min-h-0 flex-col overflow-hidden", toneClasses[tone], className)}
      >
        {triggers === 0 ? (
          <button
            type="button"
            onClick={refresh}
            disabled={disabled}
            aria-disabled={state === "refreshing" ? true : undefined}
            className={cn(
              controlReset,
              focusRing,
              "pointer-events-none absolute top-2 left-1/2 z-2 inline-flex h-8 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-pui-full bg-pui-surface px-3 text-xs font-medium text-pui-surface-foreground opacity-0 shadow-pui-md ring-1 ring-pui-border focus-visible:pointer-events-auto focus-visible:opacity-100",
            )}
          >
            <RotateCwIcon className={cn("size-3.5", state === "refreshing" && "animate-spin motion-reduce:[animation-duration:1.5s]")} />
            {text.refresh}
          </button>
        ) : null}
        <motion.div
          aria-hidden="true"
          data-pui-ptr-indicator=""
          className={cn(blockReset, "pointer-events-none absolute inset-x-0 top-0 z-0 flex items-center justify-center overflow-hidden")}
          style={{ height: pull }}
        >
          <motion.div className={cn(blockReset, "flex shrink-0 items-center gap-2.5")} style={{ opacity, scale }}>
            <span
              className={cn(
                blockReset,
                "relative grid size-8 shrink-0 place-items-center rounded-pui-full bg-pui-surface text-(--pui-tone-text) shadow-pui-sm ring-1 ring-pui-border transition-colors duration-(--pui-duration-base)",
                state === "armed" && "bg-(--pui-tone) text-(--pui-tone-fg) ring-transparent",
                state === "done" && "bg-pui-success/12 text-pui-success-text ring-pui-success/30",
                state === "error" && "bg-pui-danger/12 text-pui-danger-text ring-pui-danger/30",
              )}
            >
              {glyph === "arrow" && state !== "armed" ? (
                <svg viewBox="0 0 32 32" className={cn(blockReset, "absolute inset-0 size-full -rotate-90")} fill="none">
                  <motion.circle cx={16} cy={16} r={15} stroke="var(--pui-tone)" strokeWidth={2} strokeLinecap="round" style={{ pathLength: progress }} />
                </svg>
              ) : null}
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={glyph}
                  className={cn(blockReset, "grid place-items-center")}
                  initial={swapFrom}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={swapFrom}
                  transition={glyph === "done" && !reduced ? springs.bouncy : swap}
                >
                  {glyph === "arrow" ? (
                    <motion.span
                      className={cn(blockReset, "grid place-items-center")}
                      animate={{ rotate: state === "armed" ? 0 : 180 }}
                      transition={reduced ? { duration: 0 } : springs.snappy}
                    >
                      <ArrowUpIcon className="size-4" strokeWidth={2.25} />
                    </motion.span>
                  ) : glyph === "spin" ? (
                    <svg viewBox="0 0 24 24" fill="none" className={cn(blockReset, "size-4 animate-spin motion-reduce:[animation-duration:1.5s]", reduced && "[animation-duration:1.5s]")}>
                      <circle cx={12} cy={12} r={9} stroke="currentColor" strokeOpacity={0.2} strokeWidth={2.5} />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
                    </svg>
                  ) : glyph === "done" ? (
                    <CheckIcon className="size-4" strokeWidth={2.5} />
                  ) : (
                    <XIcon className="size-4" strokeWidth={2.5} />
                  )}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className={cn(blockReset, "flex min-w-0 flex-col leading-tight")}>
              <span className={cn(blockReset, "text-xs font-semibold whitespace-nowrap text-pui-foreground")}>{label}</span>
              {sub ? <span className={cn(blockReset, "text-[11px] whitespace-nowrap text-pui-muted-foreground")}>{sub}</span> : null}
            </span>
          </motion.div>
        </motion.div>
        <motion.div
          ref={viewportRef}
          data-pui-ptr-viewport=""
          aria-busy={state === "refreshing" ? true : undefined}
          onPointerDown={onPointerDown}
          className={cn(blockReset, "relative z-1 min-h-0 flex-1 overflow-y-auto overscroll-y-contain", viewportClassName)}
          style={{ y: pull }}
        >
          {children}
        </motion.div>
        <span role="status" className={cn(blockReset, "sr-only")}>
          {message}
        </span>
      </div>
    </PullContext.Provider>
  );
});

export interface PullToRefreshTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Text beside the icon. Without it the button is icon-only and named by the `refresh` label. */
  children?: React.ReactNode;
}

/**
 * A refresh button for keyboard and desktop users. Place it anywhere inside a PullToRefresh (a
 * sticky header row works well); its icon spins while the refresh runs. While one is mounted the
 * built-in focus-only button is not rendered.
 */
export const PullToRefreshTrigger = React.forwardRef<HTMLButtonElement, PullToRefreshTriggerProps>(function PullToRefreshTrigger(
  { children, className, onClick, disabled, ...props },
  ref,
) {
  const context = React.useContext(PullContext);
  const register = context?.register;
  React.useEffect(() => register?.(), [register]);
  const busy = context?.state === "refreshing";
  return (
    <button
      ref={ref}
      type="button"
      aria-label={children ? undefined : (context?.label ?? DEFAULT_LABELS.refresh)}
      aria-disabled={busy ? true : undefined}
      disabled={disabled ?? context?.disabled}
      data-state={context?.state ?? "idle"}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !busy) context?.refresh();
      }}
      className={cn(
        controlReset,
        focusRing,
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-pui-full text-xs font-medium text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress",
        children ? "px-3" : "w-8",
        className,
      )}
    >
      <RotateCwIcon className={cn("size-4", busy && "animate-spin motion-reduce:[animation-duration:1.5s]")} />
      {children}
    </button>
  );
});
