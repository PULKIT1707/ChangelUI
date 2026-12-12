"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers, mergeRefs } from "../lib/compose";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from "../lib/icons";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ScrollFadeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scroll axis. Default "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Deepest fade in px; it shrinks as you near an edge. Default 48. */
  fadeSize?: number;
  /** Show arrow buttons on the sides that have more content. Default false. */
  buttons?: boolean;
  /** Share of the visible size one arrow press scrolls. Default 0.8. */
  step?: number;
  /** Accessible name; makes the scroller a focusable, labelled region. */
  label?: string;
  /** Hide the native scrollbar (the fade and arrows show the overflow instead). Default true. */
  hideScrollbar?: boolean;
  /** Classes for the scrolling element (the root is the positioning wrapper). */
  viewportClassName?: string;
}

type Edges = { start: number; end: number };

/**
 * Overflow you can see: a scroller whose edges fade out only on the sides with more content, the
 * fade getting shallower as you near the edge, plus optional arrows. The fade is a mask, so it
 * works on any background.
 */
export const ScrollFade = React.forwardRef<HTMLDivElement, ScrollFadeProps>(function ScrollFade(
  {
    orientation = "horizontal",
    fadeSize = 48,
    buttons = false,
    step = 0.8,
    label,
    hideScrollbar = true,
    viewportClassName,
    className,
    children,
    onScroll,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const viewport = React.useRef<HTMLDivElement>(null);
  const merged = React.useMemo(() => mergeRefs(viewport, ref), [ref]);
  const [edges, setEdges] = React.useState<Edges>({ start: 0, end: 0 });
  const horizontal = orientation === "horizontal";

  const measure = React.useCallback(() => {
    const el = viewport.current;
    if (!el) return;
    const pos = Math.abs(horizontal ? el.scrollLeft : el.scrollTop);
    const max = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    const start = Math.round(Math.min(fadeSize, Math.max(0, pos)));
    const end = Math.round(Math.min(fadeSize, Math.max(0, max - pos)));
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, [horizontal, fadeSize]);

  React.useLayoutEffect(() => {
    measure();
    const el = viewport.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, [measure]);

  const rtl = () => !!viewport.current && getComputedStyle(viewport.current).direction === "rtl";
  const scrollBy = (dir: 1 | -1) => {
    const el = viewport.current;
    if (!el) return;
    const amount = (horizontal ? el.clientWidth : el.clientHeight) * step * dir;
    const flip = horizontal && rtl() ? -1 : 1;
    el.scrollBy({
      [horizontal ? "left" : "top"]: amount * flip,
      behavior: reduced ? "auto" : "smooth",
    } as ScrollToOptions);
  };

  const dir = horizontal ? "to right" : "to bottom";
  const mask = `linear-gradient(${dir}, transparent 0, #000 ${edges.start}px, #000 calc(100% - ${edges.end}px), transparent 100%)`;
  const PrevIcon = horizontal ? ChevronLeftIcon : ChevronUpIcon;
  const NextIcon = horizontal ? ChevronRightIcon : ChevronDownIcon;
  const arrow = (side: "start" | "end") => {
    const visible = edges[side] > 2;
    const Icon = side === "start" ? PrevIcon : NextIcon;
    return (
      <button
        type="button"
        // Pointer shortcut only: keyboard users scroll the labelled region itself.
        tabIndex={-1}
        aria-hidden="true"
        title={side === "start" ? "Scroll back" : "Scroll forward"}
        data-pui-scroll-fade-button={side}
        onClick={() => scrollBy(side === "start" ? -1 : 1)}
        className={cn(
          blockReset,
          "absolute z-10 grid size-7 place-items-center rounded-pui-full border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-md transition-[opacity,scale] duration-(--pui-duration-base) hover:bg-pui-muted focus-visible:outline-2 focus-visible:outline-pui-ring",
          horizontal ? "top-1/2 -translate-y-1/2" : "left-1/2 -translate-x-1/2",
          horizontal ? (side === "start" ? "start-1 rtl:[&>svg]:-scale-x-100" : "end-1 rtl:[&>svg]:-scale-x-100") : side === "start" ? "top-1" : "bottom-1",
          visible ? "opacity-100" : "pointer-events-none scale-90 opacity-0",
        )}
      >
        <Icon className="size-4" />
      </button>
    );
  };

  return (
    <div
      data-orientation={orientation}
      data-overflow-start={edges.start > 0 ? "" : undefined}
      data-overflow-end={edges.end > 0 ? "" : undefined}
      className={cn(blockReset, "relative", horizontal ? "w-full" : "flex flex-col", className)}
    >
      <div
        ref={merged}
        role={label ? "region" : undefined}
        aria-label={label}
        tabIndex={label ? 0 : undefined}
        {...props}
        onScroll={composeEventHandlers(onScroll, measure)}
        style={{ maskImage: mask, WebkitMaskImage: mask, ...props.style }}
        className={cn(
          blockReset,
          "rounded-[inherit] overscroll-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring",
          horizontal ? "overflow-x-auto overflow-y-hidden" : "min-h-0 flex-1 overflow-y-auto overflow-x-hidden",
          hideScrollbar && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          viewportClassName,
        )}
      >
        {children}
      </div>
      {buttons ? (
        <>
          {arrow("start")}
          {arrow("end")}
        </>
      ) : null}
    </div>
  );
});
