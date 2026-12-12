"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CheckCheckIcon, RotateCcwIcon } from "../lib/icons";
import { easings } from "../lib/motion";
import { blockReset, listReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { Button } from "./button";
import { Skeleton } from "./skeleton";

export interface InfiniteListProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** The loaded rows, as <li> elements. */
  children?: React.ReactNode;
  /** Loads the next page. Return a promise to let the list track loading and errors itself. */
  onLoadMore?: () => void | Promise<unknown>;
  /** More pages exist. Default false. */
  hasMore?: boolean;
  /** Controlled loading state (overrides the tracked promise). */
  loading?: boolean;
  /** Controlled error message (overrides the tracked promise). */
  error?: string | null;
  /** Load automatically when the end comes near. Off: the Load more button only. Default true. */
  auto?: boolean;
  /** Auto-load this many pages, then wait for Load more, so the footer stays reachable. */
  maxAutoLoads?: number;
  /** How early to load, as a CSS margin. Default "320px". */
  threshold?: string;
  /** Skeleton rows while loading. Default 3. */
  skeletonCount?: number;
  /** Custom skeleton row (rendered inside an <li>). */
  renderSkeleton?: (index: number) => React.ReactNode;
  /** Accessible name of the list. Default "Results". */
  label?: string;
  /** Shown when hasMore is false and there are rows. */
  endMessage?: React.ReactNode;
  /** Override any label. */
  labels?: Partial<Record<"loadMore" | "loading" | "retry" | "end" | "error" | "loaded", string>>;
}

const defaultLabels = {
  loadMore: "Load more",
  loading: "Loading more…",
  retry: "Retry",
  end: "You're all caught up",
  error: "Couldn't load more",
  loaded: "{n} more loaded",
};

function scrollParent(node: HTMLElement | null): HTMLElement | null {
  let el: HTMLElement | null = node;
  while (el && el !== document.body) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el;
    el = el.parentElement;
  }
  return null;
}

function DefaultSkeleton() {
  return (
    <div className={cn(blockReset, "flex items-center gap-3 px-3 py-2.5")}>
      <Skeleton className="size-9 shrink-0 rounded-pui-full" />
      <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-1.5")}>
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </div>
  );
}

/**
 * Infinite list that loads the next page from a sentinel before the end comes into view, shows
 * skeleton rows, keeps a Load more button for keyboard users, reports errors inline with Retry and
 * announces each page. Never fires twice for the same page.
 */
export const InfiniteList = React.forwardRef<HTMLDivElement, InfiniteListProps>(function InfiniteList(
  {
    children,
    onLoadMore,
    hasMore = false,
    loading: loadingProp,
    error: errorProp,
    auto = true,
    maxAutoLoads,
    threshold = "320px",
    skeletonCount = 3,
    renderSkeleton,
    label = "Results",
    endMessage,
    labels,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const text = { ...defaultLabels, ...labels };
  const [pending, setPending] = React.useState(false);
  const [failure, setFailure] = React.useState<string | null>(null);
  const [autoCount, setAutoCount] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");
  const inFlight = React.useRef(false);
  const sentinel = React.useRef<HTMLDivElement>(null);
  const count = React.Children.count(children);
  const before = React.useRef(count);
  const loading = loadingProp ?? pending;
  const error = errorProp !== undefined ? errorProp : failure;

  const load = React.useCallback(
    (source: "auto" | "button") => {
      if (!onLoadMore || inFlight.current || loading || !hasMore) return;
      inFlight.current = true;
      before.current = count;
      setFailure(null);
      setAnnounce(text.loading);
      if (source === "auto") setAutoCount((n) => n + 1);
      else setAutoCount(0);
      let result: void | Promise<unknown>;
      try {
        result = onLoadMore();
      } catch (e) {
        inFlight.current = false;
        setFailure(e instanceof Error ? e.message : text.error);
        return;
      }
      if (result && typeof result.then === "function") {
        setPending(true);
        result.then(
          () => {
            inFlight.current = false;
            setPending(false);
          },
          (e: unknown) => {
            inFlight.current = false;
            setPending(false);
            setFailure(e instanceof Error && e.message ? e.message : text.error);
          },
        );
      } else inFlight.current = false;
    },
    [onLoadMore, loading, hasMore, count, text.loading, text.error],
  );
  const loadRef = useLatestRef(load);

  // A controlled `loading` that turns false ends the page.
  React.useEffect(() => {
    if (loadingProp === false) inFlight.current = false;
  }, [loadingProp]);

  // Announce how many rows arrived, or the end.
  React.useEffect(() => {
    const added = count - before.current;
    if (added > 0) setAnnounce(text.loaded.replace("{n}", String(added)));
    else if (!hasMore && count > 0 && before.current !== count) setAnnounce(text.end);
    before.current = count;
  }, [count, hasMore, text.loaded, text.end]);

  const autoAllowed = auto && hasMore && !error && (maxAutoLoads === undefined || autoCount < maxAutoLoads);

  React.useEffect(() => {
    const node = sentinel.current;
    if (!autoAllowed || !node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadRef.current("auto");
      },
      { root: scrollParent(node.parentElement), rootMargin: `0px 0px ${threshold} 0px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // count: re-observe after each page so a sentinel still in view fires again.
  }, [autoAllowed, threshold, loadRef, count, loading]);

  const fade = reduced ? { opacity: 0 } : { opacity: 0, y: 6 };
  const footer = error ? "error" : loading ? "loading" : hasMore ? "more" : count > 0 ? "end" : "none";

  return (
    <div ref={ref} data-state={footer} {...props} className={cn(blockReset, "flex flex-col", className)}>
      <ul aria-label={label} aria-busy={loading || undefined} className={cn(listReset, "flex flex-col")}>
        {children}
        {loading
          ? Array.from({ length: skeletonCount }, (_, i) => (
              <li key={`skeleton-${i}`} aria-hidden="true" data-skeleton="" className={cn(blockReset)}>
                {renderSkeleton ? renderSkeleton(i) : <DefaultSkeleton />}
              </li>
            ))
          : null}
      </ul>
      <div ref={sentinel} aria-hidden="true" data-infinite-sentinel="" className={cn(blockReset, "h-px w-full")} />
      <div className={cn(blockReset, "flex min-h-12 items-center justify-center px-3 py-2")}>
        <AnimatePresence initial={false} mode="wait">
          {footer === "error" ? (
            <motion.div
              key="error"
              initial={fade}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: easings.out }}
              className={cn(blockReset, "flex flex-wrap items-center justify-center gap-3 rounded-pui-lg border border-pui-danger/30 bg-pui-danger/8 px-3 py-1.5 text-sm text-pui-danger-text")}
            >
              <span className={cn(blockReset)}>{error || text.error}</span>
              <Button size="sm" variant="outline" tone="danger" leadingIcon={<RotateCcwIcon aria-hidden="true" />} onClick={() => load("button")}>
                {text.retry}
              </Button>
            </motion.div>
          ) : footer === "more" ? (
            <motion.div key="more" initial={fade} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: easings.out }}>
              <Button size="sm" variant="ghost" tone="neutral" onClick={() => load("button")}>
                {text.loadMore}
              </Button>
            </motion.div>
          ) : footer === "end" ? (
            <motion.p
              key="end"
              initial={fade}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: easings.out }}
              className={cn(blockReset, "flex items-center gap-1.5 text-xs text-pui-muted-foreground")}
            >
              <CheckCheckIcon aria-hidden="true" className="size-3.5" />
              {endMessage ?? text.end}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>
    </div>
  );
});
