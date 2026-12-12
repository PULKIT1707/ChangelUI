"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PanZoomProps extends MotionSafeHTMLProps<HTMLDivElement> {
  /** The content to explore: an image, SVG, diagram or floor plan. */
  children: React.ReactNode;
  /** Default 0.1. */
  minZoom?: number;
  /** Default 8. */
  maxZoom?: number;
  /** Zoom factor per button press or key press. Default 1.25. */
  step?: number;
  /**
   * Mouse wheel behavior. "pan" (default) scrolls the content and zooms with Ctrl/Cmd + wheel or a
   * trackpad pinch, "zoom" always zooms, "off" leaves the wheel to the page.
   */
  wheel?: "pan" | "zoom" | "off";
  /** Fit the content into view once it has been measured. Default true. */
  fitOnMount?: boolean;
  /** Show the minimap (renders the content a second time, scaled down). Default true. */
  minimap?: boolean;
  /** Show the zoom toolbar. Default true. */
  toolbar?: boolean;
  /** Accessible name of the surface. Default "Zoomable view". */
  label?: string;
  /** Called with the zoom level whenever it changes. */
  onZoomChange?: (zoom: number) => void;
}

interface View {
  x: number;
  y: number;
  z: number;
  animate: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const MINI_W = 132;
const MINI_H = 92;

function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(blockReset, "size-4")}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const toolButton = cn(
  controlReset,
  "grid size-8 cursor-pointer place-items-center rounded-pui-md text-pui-foreground hover:bg-pui-muted disabled:cursor-not-allowed disabled:opacity-40",
  focusRing,
);

/**
 * Pan and zoom surface for diagrams, floor plans and large images: drag or wheel to pan, Ctrl/Cmd +
 * wheel or pinch to zoom around the pointer, keyboard +/−/0/arrows, a fit button and a clickable minimap.
 */
export const PanZoom = React.forwardRef<HTMLDivElement, PanZoomProps>(function PanZoom(
  {
    children,
    minZoom = 0.1,
    maxZoom = 8,
    step = 1.25,
    wheel = "pan",
    fitOnMount = true,
    minimap = true,
    toolbar = true,
    label = "Zoomable view",
    onZoomChange,
    className,
    onKeyDown,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const [view, setView] = React.useState<View>({ x: 0, y: 0, z: 1, animate: false });
  const [box, setBox] = React.useState({ vw: 0, vh: 0, cw: 0, ch: 0 });
  const [dragging, setDragging] = React.useState(false);
  const fitted = React.useRef(false);
  const viewRef = useLatestRef(view);
  const boxRef = useLatestRef(box);
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const pinch = React.useRef<{ dist: number } | null>(null);
  const lo = Math.max(0.01, Math.min(minZoom, maxZoom));
  const hi = Math.max(minZoom, maxZoom);
  const onZoomRef = useLatestRef(onZoomChange);

  const fitView = React.useCallback(
    (b = boxRef.current): View | null => {
      if (!b.cw || !b.ch || !b.vw || !b.vh) return null;
      const z = clamp(Math.min(b.vw / b.cw, b.vh / b.ch) * 0.92, lo, hi);
      return { z, x: (b.vw - b.cw * z) / 2, y: (b.vh - b.ch * z) / 2, animate: true };
    },
    [lo, hi, boxRef],
  );

  const zoomAt = React.useCallback(
    (factor: number, px: number, py: number, animate: boolean) => {
      setView((v) => {
        const z = clamp(v.z * factor, lo, hi);
        const k = z / v.z;
        return { z, x: px - (px - v.x) * k, y: py - (py - v.y) * k, animate };
      });
    },
    [lo, hi],
  );

  React.useEffect(() => {
    onZoomRef.current?.(view.z);
  }, [view.z, onZoomRef]);

  // Measure the viewport and the natural content size.
  React.useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root || !content || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const next = { vw: root.clientWidth, vh: root.clientHeight, cw: content.offsetWidth, ch: content.offsetHeight };
      setBox(next);
      if (fitOnMount && !fitted.current) {
        const v = fitView(next);
        if (v) {
          fitted.current = true;
          setView({ ...v, animate: false });
        }
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(content);
    return () => observer.disconnect();
  }, [fitOnMount, fitView]);

  // Wheel needs a non-passive listener to stop the page from scrolling.
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || wheel === "off") return;
    const onWheel = (event: WheelEvent) => {
      const rect = root.getBoundingClientRect();
      const zooming = wheel === "zoom" || event.ctrlKey || event.metaKey;
      event.preventDefault();
      if (zooming) {
        const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015));
        zoomAt(factor, event.clientX - rect.left, event.clientY - rect.top, false);
      } else {
        setView((v) => ({ ...v, x: v.x - event.deltaX, y: v.y - event.deltaY, animate: false }));
      }
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [wheel, zoomAt]);

  const center = () => ({ px: boxRef.current.vw / 2, py: boxRef.current.vh / 2 });
  const zoomBy = (factor: number) => {
    const { px, py } = center();
    zoomAt(factor, px, py, true);
  };
  const fit = () => {
    const v = fitView();
    if (v) setView(v);
  };
  const actual = () => {
    const { px, py } = center();
    zoomAt(1 / viewRef.current.z, px, py, true);
  };
  const pan = (dx: number, dy: number) => setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy, animate: true }));

  const local = (event: React.PointerEvent) => {
    const rect = rootRef.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if ((event.target as HTMLElement).closest("[data-pan-zoom-ui]")) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, local(event));
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    }
    setDragging(true);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(event.pointerId);
    if (!prev) return;
    const next = local(event);
    pointers.current.set(event.pointerId, next);
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      zoomAt(dist / pinch.current.dist, (a.x + b.x) / 2, (a.y + b.y) / 2, false);
      pinch.current.dist = dist;
      return;
    }
    setView((v) => ({ ...v, x: v.x + next.x - prev.x, y: v.y + next.y - prev.y, animate: false }));
  };
  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) setDragging(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.target !== event.currentTarget) return;
    const amount = event.shiftKey ? 160 : 48;
    const map: Record<string, () => void> = {
      "+": () => zoomBy(step),
      "=": () => zoomBy(step),
      "-": () => zoomBy(1 / step),
      _: () => zoomBy(1 / step),
      "0": fit,
      "1": actual,
      ArrowLeft: () => pan(amount, 0),
      ArrowRight: () => pan(-amount, 0),
      ArrowUp: () => pan(0, amount),
      ArrowDown: () => pan(0, -amount),
    };
    const action = map[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const m = box.cw && box.ch ? Math.min(MINI_W / box.cw, MINI_H / box.ch) : 0;
  const percent = Math.round(view.z * 100);
  const transition = view.animate && !reduced ? springs.smooth : { duration: 0 };

  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- role="application" is the pan/zoom keyboard surface, like the interactive charts */
  return (
    <div
      ref={mergedRef}
      role="application"
      aria-roledescription="pan and zoom"
      aria-label={label}
      aria-keyshortcuts="+ - 0 1 ArrowLeft ArrowRight ArrowUp ArrowDown"
      tabIndex={0}
      data-dragging={dragging ? "" : undefined}
      {...props}
      onKeyDown={handleKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      className={cn(
        blockReset,
        "relative h-80 w-full touch-none select-none overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted",
        "bg-[radial-gradient(var(--pui-border)_1px,transparent_1px)] bg-[length:16px_16px]",
        dragging ? "cursor-grabbing" : "cursor-grab",
        focusRing,
        className,
      )}
    >
      <motion.div
        ref={contentRef}
        initial={false}
        animate={{ x: view.x, y: view.y, scale: view.z }}
        transition={transition}
        style={{ originX: 0, originY: 0 }}
        className={cn(blockReset, "absolute left-0 top-0 w-max [&_img]:pointer-events-none [&_img]:max-w-none")}
      >
        {children}
      </motion.div>

      {toolbar ? (
        <div
          data-pan-zoom-ui=""
          role="toolbar"
          aria-label="Zoom controls"
          className={cn(
            blockReset,
            "absolute bottom-3 left-3 flex cursor-default items-center gap-0.5 rounded-pui-lg border border-pui-border bg-pui-background p-1 shadow-pui-md",
          )}
        >
          <button
            type="button"
            aria-label="Zoom out"
            disabled={view.z <= lo + 1e-6}
            onClick={() => zoomBy(1 / step)}
            className={toolButton}
          >
            <Icon d="M3.5 8h9" />
          </button>
          <button
            type="button"
            aria-label={`Zoom ${percent}%, reset to 100%`}
            onClick={actual}
            className={cn(
              controlReset,
              "h-8 min-w-14 cursor-pointer rounded-pui-md px-1.5 text-xs font-medium tabular-nums text-pui-foreground hover:bg-pui-muted",
              focusRing,
            )}
          >
            {percent}%
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={view.z >= hi - 1e-6}
            onClick={() => zoomBy(step)}
            className={toolButton}
          >
            <Icon d="M3.5 8h9M8 3.5v9" />
          </button>
          <span aria-hidden="true" className={cn(blockReset, "mx-0.5 h-5 w-px bg-pui-border")} />
          <button type="button" aria-label="Fit to view" onClick={fit} className={toolButton}>
            <Icon d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
          </button>
        </div>
      ) : null}

      {minimap && m > 0 ? (
        <div
          data-pan-zoom-ui=""
          aria-hidden="true"
          onPointerDown={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const cx = (event.clientX - rect.left) / m;
            const cy = (event.clientY - rect.top) / m;
            setView((v) => ({ ...v, x: box.vw / 2 - cx * v.z, y: box.vh / 2 - cy * v.z, animate: true }));
          }}
          style={{ width: box.cw * m, height: box.ch * m }}
          className={cn(
            blockReset,
            "absolute right-3 top-3 cursor-pointer overflow-hidden rounded-pui-md border border-pui-border bg-pui-background shadow-pui-md",
          )}
        >
          <div
            style={{ width: box.cw, transform: `scale(${m})`, transformOrigin: "0 0" }}
            className={cn(blockReset, "pointer-events-none opacity-80 [&_img]:max-w-none")}
          >
            {children}
          </div>
          <div
            style={{
              left: (-view.x / view.z) * m,
              top: (-view.y / view.z) * m,
              width: (box.vw / view.z) * m,
              height: (box.vh / view.z) * m,
            }}
            className={cn(
              blockReset,
              "pointer-events-none absolute rounded-pui-sm border-2 border-pui-primary bg-pui-primary/10",
            )}
          />
        </div>
      ) : null}
    </div>
  );
});
/* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
