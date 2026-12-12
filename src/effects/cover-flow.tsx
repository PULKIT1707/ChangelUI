"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface CoverFlowItem {
  /** Stable key. Defaults to the title. */
  id?: string;
  title: string;
  /** Image URL. Without one, a theme gradient fills the cover. */
  src?: string;
  /** Alt text for the image. Default "" (the title already names the cover). */
  alt?: string;
  /** Second caption line, shown under the centered cover. */
  description?: React.ReactNode;
}
export interface CoverFlowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: CoverFlowItem[];
  /** Controlled centered index. */
  index?: number;
  /** Uncontrolled starting index. Default the middle item. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Called when the centered cover is clicked or activated with Enter. */
  onSelect?: (item: CoverFlowItem, index: number) => void;
  /** Cover size in px (covers are square). Default 180. */
  coverSize?: number;
  /** Degrees the side covers turn away. Default 55. */
  angle?: number;
  /** Covers shown on each side of the center. Default 3. */
  visible?: number;
  /** Mirror each cover on the floor. Default true. */
  reflection?: boolean;
  /** Show the caption of the centered cover. Default true. */
  caption?: boolean;
}
const GRADIENTS = [
  "linear-gradient(150deg,var(--pui-chart-1),var(--pui-chart-3))",
  "linear-gradient(150deg,var(--pui-chart-2),var(--pui-chart-5))",
  "linear-gradient(150deg,var(--pui-chart-4),var(--pui-chart-6))",
  "linear-gradient(150deg,var(--pui-chart-7),var(--pui-chart-2))",
  "linear-gradient(150deg,var(--pui-chart-8),var(--pui-chart-1))",
] as const;
function clampIndex(i: number, n: number): number {
  if (n <= 0) return 0;
  return Math.min(n - 1, Math.max(0, Math.round(Number.isFinite(i) ? i : 0)));
}
/**
 * A CSS-3D cover flow: the centered cover faces the viewer and its neighbours turn away on either
 * side. Arrow keys, Home and End, a click on a side cover, a drag or a horizontal wheel move it.
 */
export const CoverFlow = React.forwardRef<HTMLDivElement, CoverFlowProps>(function CoverFlow(
  {
    items,
    index: indexProp,
    defaultIndex,
    onIndexChange,
    onSelect,
    coverSize = 180,
    angle = 55,
    visible = 3,
    reflection = true,
    caption = true,
    className,
    style,
    ...props
  },
  ref,
) {
  const n = items.length;
  const reduced = usePrefersReducedMotion();
  const [rawIndex, setRawIndex] = useControllableState<number>({
    value: indexProp,
    defaultValue: () => defaultIndex ?? Math.floor((n - 1) / 2),
    onChange: onIndexChange,
    name: "index",
  });
  const index = clampIndex(rawIndex, n);
  const size = Math.max(64, Number.isFinite(coverSize) ? coverSize : 180);
  const turn = Math.min(85, Math.max(0, Number.isFinite(angle) ? angle : 55));
  const side = Math.max(1, Math.floor(Number.isFinite(visible) ? visible : 3));
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const drag = React.useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const wheel = React.useRef(0);
  const go = (next: number, focus = false) => {
    const target = clampIndex(next, n);
    if (target !== index) setRawIndex(target);
    if (focus) buttons.current[target]?.focus({ preventScroll: true });
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: n - 1 };
    const next = map[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next, true);
  };
  const transition = reduced ? { duration: 0 } : springs.smooth;
  const gap = size * 0.28;
  const current = items[index];
  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      data-index={index}
      {...props}
      style={{ ...style }}
      className={cn(blockReset, "flex w-full flex-col items-center gap-3", className)}
    >
      <ul
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          drag.current = { x: event.clientX, id: event.pointerId, moved: false };
        }}
        onPointerMove={(event) => {
          const d = drag.current;
          if (!d || d.id !== event.pointerId) return;
          const steps = Math.trunc((d.x - event.clientX) / (gap * 1.6));
          if (steps !== 0) {
            d.moved = true;
            d.x -= steps * gap * 1.6;
            go(index + steps);
          }
        }}
        onPointerUp={() => {
          // Keep `moved` until the click that follows this pointerup has been ignored.
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={() => (drag.current = null)}
        onWheel={(event) => {
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
          wheel.current += event.deltaX;
          if (Math.abs(wheel.current) > 60) {
            go(index + Math.sign(wheel.current));
            wheel.current = 0;
          }
        }}
        style={{ height: size * (reflection ? 1.5 : 1.15), perspective: size * 5 }}
        className={cn(listReset, "relative w-full touch-pan-y select-none overflow-hidden [transform-style:preserve-3d]")}
      >
        {items.map((item, i) => {
          const k = i - index;
          const away = Math.abs(k);
          const hidden = away > side;
          const x = k === 0 ? 0 : Math.sign(k) * (size * 0.62 + (away - 1) * gap);
          return (
            <motion.li
              key={item.id ?? item.title}
              initial={false}
              animate={{
                x,
                rotateY: k === 0 ? 0 : -Math.sign(k) * turn,
                z: k === 0 ? 0 : -size * 0.6,
                opacity: hidden ? 0 : 1,
                zIndex: n - away,
              }}
              transition={transition}
              aria-hidden={hidden || undefined}
              style={{ width: size, height: size, left: `calc(50% - ${size / 2}px)`, top: size * 0.08 }}
              className={cn(blockReset, "absolute [transform-style:preserve-3d]", hidden && "pointer-events-none")}
            >
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                tabIndex={k === 0 ? 0 : -1}
                aria-label={item.title}
                aria-current={k === 0 ? "true" : undefined}
                onKeyDown={(event) => onKeyDown(event, i)}
                onClick={() => {
                  if (drag.current?.moved) return;
                  if (k !== 0) go(i);
                  else onSelect?.(item, i);
                }}
                className={cn(
                  controlReset,
                  "relative block size-full cursor-pointer overflow-hidden rounded-pui-lg border border-pui-border bg-pui-muted shadow-pui-lg",
                  focusRing,
                )}
              >
                <Art item={item} i={i} />
                {k !== 0 ? (
                  <span aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-pui-foreground/0 to-pui-foreground/25" style={{ transform: k > 0 ? "scaleX(-1)" : undefined }} />
                ) : null}
              </button>
              {reflection ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-full mt-1 block overflow-hidden rounded-pui-lg opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_45%)]"
                  style={{ height: size, transform: "scaleY(-1)" }}
                >
                  <Art item={item} i={i} />
                </span>
              ) : null}
            </motion.li>
          );
        })}
      </ul>
      {caption && current ? (
        <div className="flex min-h-10 flex-col items-center text-center" aria-live="polite" aria-atomic="true">
          <span className="text-sm font-semibold text-pui-foreground">{current.title}</span>
          <span className="text-xs text-pui-muted-foreground">
            {current.description ? <>{current.description} · </> : null}
            {index + 1} of {n}
          </span>
        </div>
      ) : null}
    </div>
  );
});
function Art({ item, i }: { item: CoverFlowItem; i: number }) {
  return item.src ? (
    <img src={item.src} alt={item.alt ?? ""} draggable={false} className={cn(blockReset, "absolute inset-0 size-full object-cover")} />
  ) : (
    <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: GRADIENTS[i % GRADIENTS.length] }} />
  );
}
