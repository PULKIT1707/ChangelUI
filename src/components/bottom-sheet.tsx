"use client";
import { animate, motion, useDragControls, useMotionValue, useTransform, type PanInfo } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { ModalLayer } from "../lib/modal";
import { easings, springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { MotionSafeHTMLProps } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface BottomSheetProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Resting heights as fractions of the viewport, smallest first. Default [0.35, 0.65, 0.92]. */
  snapPoints?: number[];
  /** Controlled index into snapPoints. */
  snapIndex?: number;
  /** Index the sheet opens at. Default 0. */
  defaultSnapIndex?: number;
  onSnapIndexChange?: (index: number) => void;
  /** Heading; also names the dialog. */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Escape, a backdrop click and flicking below the lowest point close it. Default true. */
  dismissible?: boolean;
  /** Fixed content under the scroll area (actions). */
  footer?: React.ReactNode;
  /** Portal target. Default document.body. */
  container?: HTMLElement | null;
}

const DEFAULT_SNAPS = [0.35, 0.65, 0.92];
const clampIndex = (i: number, n: number) => Math.min(n - 1, Math.max(0, i));

function useViewportHeight(open: boolean) {
  const [h, setH] = React.useState(0);
  React.useEffect(() => {
    if (!open) return;
    const read = () => setH(window.visualViewport?.height ?? window.innerHeight);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [open]);
  return h;
}

/**
 * A mobile-style sheet that rests at peek, half and full heights: drag the grabber or flick and
 * it lands on the snap point the gesture was heading for, the backdrop deepens as it grows, and
 * the grabber is a keyboard control (arrows step, Enter cycles). Modal, with the Dialog's focus trap.
 */
export const BottomSheet = React.forwardRef<HTMLDivElement, BottomSheetProps>(function BottomSheet(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    snapPoints = DEFAULT_SNAPS,
    snapIndex: snapProp,
    defaultSnapIndex = 0,
    onSnapIndexChange,
    title,
    description,
    dismissible = true,
    footer,
    container,
    className,
    children,
    ...props
  },
  ref,
) {
  const id = React.useId();
  const reduced = usePrefersReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const [snapRaw, setSnap] = useControllableState({
    value: snapProp,
    defaultValue: defaultSnapIndex,
    onChange: onSnapIndexChange,
    name: "snapIndex",
  });
  const snaps = snapPoints.length ? snapPoints : DEFAULT_SNAPS;
  const snap = clampIndex(snapRaw, snaps.length);
  const top = snaps[snaps.length - 1] ?? 1;
  const vh = useViewportHeight(open);
  const full = vh * top;
  const offsetFor = React.useCallback((i: number) => vh * (top - (snaps[clampIndex(i, snaps.length)] ?? top)), [vh, top, snaps]);
  const y = useMotionValue(10_000);
  const height = useTransform(y, (v) => Math.max(0, full - v));
  const dragControls = useDragControls();
  const local = React.useRef<HTMLDivElement>(null);
  const merged = React.useMemo(() => mergeRefs(local, ref), [ref]);
  const dragged = React.useRef(false);

  // Reopen at the default snap.
  const wasOpen = React.useRef(open);
  React.useEffect(() => {
    if (open && !wasOpen.current && snapProp === undefined) setSnap(defaultSnapIndex);
    wasOpen.current = open;
  }, [open, snapProp, defaultSnapIndex, setSnap]);

  // Slide to the active snap (and in from below on open).
  React.useEffect(() => {
    if (!open || !vh) return;
    if (y.get() > full) y.jump(full);
    const target = offsetFor(snap);
    const controls = reduced ? (y.jump(target), undefined) : animate(y, target, springs.smooth);
    return () => controls?.stop();
  }, [open, vh, snap, full, offsetFor, reduced, y]);

  const onDragEnd = (_e: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    // Project where the flick was heading, then land on the nearest resting height.
    const projected = y.get() + info.velocity.y * 0.2;
    const shown = full - projected;
    const lowest = vh * (snaps[0] ?? 0);
    if (dismissible && (shown < lowest * 0.6 || (snap === 0 && info.velocity.y > 900))) {
      setOpen(false);
      return;
    }
    let best = 0;
    snaps.forEach((s, i) => {
      if (Math.abs(vh * s - shown) < Math.abs(vh * (snaps[best] ?? 0) - shown)) best = i;
    });
    if (best === snap) animate(y, offsetFor(best), springs.smooth);
    else setSnap(best);
  };

  const onHandleKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = snaps.length - 1;
    const next =
      event.key === "ArrowUp" || event.key === "PageUp"
        ? snap + 1
        : event.key === "ArrowDown" || event.key === "PageDown"
          ? snap - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    if (next < 0 && dismissible) setOpen(false);
    else setSnap(clampIndex(next, snaps.length));
  };

  const percent = Math.round((snaps[snap] ?? 0) * 100);
  const backdrop = Math.min(1, 0.45 + snap / Math.max(1, snaps.length - 1) * 0.55);

  return (
    <ModalLayer
      open={open}
      onDismiss={() => setOpen(false)}
      dismissible={dismissible}
      container={container}
      initialFocus="first"
      overlayProps={{
        animate: { opacity: backdrop, transition: { duration: reduced ? 0.15 : 0.3, ease: easings.out } },
      }}
      initial={{ opacity: reduced ? 0 : 1 }}
      animate={{ opacity: 1 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.15 } }
          : { y: full + 24, transition: { duration: 0.22, ease: easings.inQuint } }
      }
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: full }}
      dragElastic={{ top: 0.08, bottom: 0.5 }}
      dragMomentum={false}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={onDragEnd}
      aria-labelledby={title ? `${id}-title` : undefined}
      aria-describedby={description ? `${id}-desc` : undefined}
      data-snap={snap}
      {...props}
      ref={merged}
      style={{ y, height: full || undefined, ...props.style }}
      className={cn("inset-x-0 bottom-0 mx-auto w-full max-w-xl outline-hidden", className)}
    >
      <motion.div
        style={{ height }}
        className="flex flex-col overflow-hidden rounded-t-pui-xl border border-b-0 border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-xl backdrop-blur-(--pui-surface-blur)"
      >
        <button
          type="button"
          aria-label={`Sheet height ${percent}%. Arrow keys resize`}
          aria-keyshortcuts="ArrowUp ArrowDown"
          data-pui-bottom-sheet-handle=""
          onPointerDown={(event) => {
            if (event.button === 0) dragControls.start(event);
          }}
          onKeyDown={onHandleKey}
          onClick={(event) => {
            // A tap (no drag) cycles up, wrapping back to the lowest point.
            if (event.detail === 0) return;
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            setSnap(snap >= snaps.length - 1 ? 0 : snap + 1);
          }}
          className={cn(
            blockReset,
            "group flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-pui-xl active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-pui-ring",
          )}
        >
          <span className="h-1.5 w-11 rounded-pui-full bg-pui-muted-foreground/35 transition-[width,background-color] duration-(--pui-duration-fast) group-hover:w-14 group-hover:bg-pui-muted-foreground/60" />
        </button>
        {title || description ? (
          <div className="shrink-0 px-5 pb-3">
            {title ? (
              <h2 id={`${id}-title`} className="m-0 text-base font-semibold leading-tight">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p id={`${id}-desc`} className="m-0 mt-1 text-sm text-pui-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        {footer ? <div className="shrink-0 border-t border-pui-border px-5 py-3">{footer}</div> : null}
      </motion.div>
    </ModalLayer>
  );
});
