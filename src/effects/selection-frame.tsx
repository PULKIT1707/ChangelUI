"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface SelectionFrameSize {
  width: number;
  height: number;
}
export type SelectionHandle = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export interface SelectionFrameProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onResize"> {
  children: React.ReactNode;
  /** Layer name on the tag above the frame. Default "Frame". */
  name?: string;
  /** Selected (controlled). */
  selected?: boolean;
  /** Initial selection when uncontrolled. Default false. */
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Corner handles resize the frame by pointer or arrow keys. Default false. */
  resizable?: boolean;
  /** Keep the aspect ratio while resizing (Shift toggles it). Default false. */
  lockAspect?: boolean;
  /** Smallest size in px. Default 48. */
  minWidth?: number;
  minHeight?: number;
  /** Fires while resizing. */
  onResize?: (size: SelectionFrameSize) => void;
  /** Show the W × H badge under the frame. Default true. */
  showSize?: boolean;
  /** Frame color, any CSS color. Default the primary token. */
  color?: string;
}
const HANDLES: Array<{ id: SelectionHandle; x: -1 | 1; y: -1 | 1; cls: string; cursor: string }> = [
  { id: "top-left", x: -1, y: -1, cls: "-left-1 -top-1", cursor: "nwse-resize" },
  { id: "top-right", x: 1, y: -1, cls: "-right-1 -top-1", cursor: "nesw-resize" },
  { id: "bottom-left", x: -1, y: 1, cls: "-left-1 -bottom-1", cursor: "nesw-resize" },
  { id: "bottom-right", x: 1, y: 1, cls: "-right-1 -bottom-1", cursor: "nwse-resize" },
];
/** New size after dragging a corner by (dx, dy), honoring the minimum and the aspect lock. */
export function resizeBy(
  start: SelectionFrameSize,
  handle: { x: -1 | 1; y: -1 | 1 },
  dx: number,
  dy: number,
  opts: { minWidth: number; minHeight: number; lockAspect: boolean },
): SelectionFrameSize {
  let width = Math.max(opts.minWidth, start.width + dx * handle.x);
  let height = Math.max(opts.minHeight, start.height + dy * handle.y);
  if (opts.lockAspect && start.width > 0 && start.height > 0) {
    const ratio = start.width / start.height;
    if (Math.abs(dx) >= Math.abs(dy)) height = Math.max(opts.minHeight, width / ratio);
    else width = Math.max(opts.minWidth, height * ratio);
  }
  return { width: Math.round(width), height: Math.round(height) };
}
/**
 * Design-tool selection around any element: a hover outline, then on click a frame with a layer
 * tag, corner handles and a live W × H badge. With `resizable`, the handles resize the frame by
 * pointer or by arrow keys (Shift for 10 px). Escape or a click outside clears the selection.
 */
export const SelectionFrame = React.forwardRef<HTMLDivElement, SelectionFrameProps>(function SelectionFrame(
  {
    children,
    name = "Frame",
    selected: selectedProp,
    defaultSelected = false,
    onSelectedChange,
    resizable = false,
    lockAspect = false,
    minWidth = 48,
    minHeight = 48,
    onResize,
    showSize = true,
    color,
    className,
    style,
    onKeyDown,
    onPointerDown,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const localRef = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const [own, setOwn] = React.useState(defaultSelected);
  const selected = selectedProp ?? own;
  const [measured, setMeasured] = React.useState<SelectionFrameSize | null>(null);
  const [size, setSize] = React.useState<SelectionFrameSize | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const setSelected = React.useCallback(
    (v: boolean) => {
      if (selectedProp === undefined) setOwn(v);
      onSelectedChange?.(v);
    },
    [selectedProp, onSelectedChange],
  );
  React.useEffect(() => {
    const el = localRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setMeasured({ width: Math.round(el.offsetWidth), height: Math.round(el.offsetHeight) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => {
    if (!selected) return;
    const away = (e: PointerEvent) => {
      if (localRef.current && !localRef.current.contains(e.target as Node)) setSelected(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [selected, setSelected]);
  const apply = (next: SelectionFrameSize) => {
    setSize(next);
    onResize?.(next);
  };
  const current = (): SelectionFrameSize => size ?? measured ?? { width: localRef.current?.offsetWidth ?? 0, height: localRef.current?.offsetHeight ?? 0 };
  const startDrag = (h: (typeof HANDLES)[number]) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const start = current();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const target = e.currentTarget;
    target.setPointerCapture?.(e.pointerId);
    setDragging(true);
    const move = (ev: PointerEvent) => apply(resizeBy(start, h, ev.clientX - x0, ev.clientY - y0, { minWidth, minHeight, lockAspect: lockAspect !== ev.shiftKey }));
    const up = () => {
      setDragging(false);
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };
  const keyResize = (h: (typeof HANDLES)[number]) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 10 : 1;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = d[e.key];
    if (!v) return;
    e.preventDefault();
    e.stopPropagation();
    apply(resizeBy(current(), h, v[0], v[1], { minWidth, minHeight, lockAspect }));
  };
  const shown = size ?? measured;
  const tone = color ?? "var(--pui-primary)";
  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- a selectable layer like a design-tool canvas object: Enter toggles, Escape clears; its children may be interactive, so it cannot be a button */
  return (
    <div
      ref={mergedRef}
      tabIndex={0}
      role="group"
      aria-label={`${name}${selected ? ", selected" : ""}`}
      data-state={selected ? "selected" : "idle"}
      {...props}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!e.defaultPrevented) setSelected(true);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelected(!selected);
        } else if (e.key === "Escape" && selected) setSelected(false);
      }}
      style={{ ...style, ...(size ? { width: size.width, height: size.height } : null), ["--pui-sf" as string]: tone }}
      className={cn(
        blockReset,
        "group/sf relative inline-block outline-hidden",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[1px] after:outline-solid after:outline-1 after:outline-transparent after:transition-[outline-color] after:duration-150",
        selected ? "after:outline-[color:var(--pui-sf)]" : "hover:after:outline-[color:color-mix(in_oklab,var(--pui-sf)_60%,transparent)] focus-visible:after:outline-2 focus-visible:after:outline-[color:var(--pui-sf)]",
        className,
      )}
    >
      {children}
      <AnimatePresence>
        {selected ? (
          <motion.div
            key="frame"
            aria-hidden={resizable ? undefined : true}
            className={cn(blockReset, "pointer-events-none absolute inset-0 z-10")}
            initial={reduced ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
          >
            <span
              className={cn(blockReset, "absolute -top-6 left-0 max-w-full truncate rounded-[3px] px-1.5 py-0.5 text-[11px] font-medium leading-tight text-pui-primary-foreground")}
              style={{ background: tone }}
            >
              {name}
            </span>
            {HANDLES.map((h) =>
              resizable ? (
                <button
                  key={h.id}
                  type="button"
                  aria-label={`Resize ${name} from the ${h.id.replace("-", " ")} corner`}
                  onPointerDown={startDrag(h)}
                  onKeyDown={keyResize(h)}
                  className={cn(
                    controlReset,
                    "pointer-events-auto absolute size-2.5 touch-none rounded-[1px] border bg-pui-background outline-hidden before:absolute before:-inset-2 before:content-[''] focus-visible:ring-2 focus-visible:ring-pui-ring",
                    h.cls,
                  )}
                  style={{ borderColor: tone, cursor: h.cursor }}
                />
              ) : (
                <span key={h.id} className={cn(blockReset, "absolute size-2 rounded-[1px] border bg-pui-background", h.cls)} style={{ borderColor: tone }} />
              ),
            )}
            {showSize && shown ? (
              <span
                className={cn(blockReset, "absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[3px] px-1.5 py-0.5 text-[11px] font-medium leading-tight tabular-nums text-pui-primary-foreground")}
                style={{ background: tone, opacity: dragging ? 1 : 0.92 }}
              >
                {shown.width} × {shown.height}
              </span>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
});
