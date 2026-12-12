"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface RingCarouselItem {
  /** Stable key. Defaults to the title. */
  id?: string;
  title: string;
  /** Second caption line, shown for the front card. */
  description?: React.ReactNode;
  /** Image URL. Without one, a theme gradient fills the card. */
  src?: string;
  /** Alt text for the image. Default "" (the title already names the card). */
  alt?: string;
}

export interface RingCarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: RingCarouselItem[];
  /** Starting front card. Default 0. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Called when the front card is clicked or activated with Enter. */
  onSelect?: (item: RingCarouselItem, index: number) => void;
  /** Card width in px. Default 180. */
  cardWidth?: number;
  /** Card height in px. Default 240. */
  cardHeight?: number;
  /** Space between neighbouring cards on the ring, in px. Default 24. */
  gap?: number;
  /** Seconds between automatic turns; 0 turns it off. Pauses on hover and focus. Default 0. */
  autoplay?: number;
  /** Prev/next buttons under the ring. Default true. */
  controls?: boolean;
  /** Caption of the front card. Default true. */
  caption?: boolean;
}

const GRADIENTS = [
  "linear-gradient(160deg,var(--pui-chart-1),var(--pui-chart-3))",
  "linear-gradient(160deg,var(--pui-chart-2),var(--pui-chart-5))",
  "linear-gradient(160deg,var(--pui-chart-4),var(--pui-chart-6))",
  "linear-gradient(160deg,var(--pui-chart-7),var(--pui-chart-2))",
  "linear-gradient(160deg,var(--pui-chart-8),var(--pui-chart-1))",
] as const;

const mod = (i: number, n: number) => (n ? ((i % n) + n) % n : 0);

/** Ring radius that seats `n` cards of `width` with `gap` between them. Exported for tests. */
export function ringRadius(n: number, width: number, gap: number): number {
  if (n < 3) return Math.round((width + gap) / 2);
  return Math.round((width + gap) / 2 / Math.tan(Math.PI / n));
}

/**
 * Cards seated on a CSS-3D ring that turns to bring one to the front: a compact way to show a
 * portfolio, product finishes or a team in a hero without a long scroll. Arrow keys, Home and End,
 * the buttons, a drag or a click on a side card turn it the short way round; optional autoplay
 * pauses on hover and focus. Reduced motion snaps between cards and turns autoplay off.
 */
export const RingCarousel = React.forwardRef<HTMLDivElement, RingCarouselProps>(function RingCarousel(
  {
    items,
    defaultIndex = 0,
    onIndexChange,
    onSelect,
    cardWidth = 180,
    cardHeight = 240,
    gap = 24,
    autoplay = 0,
    controls = true,
    caption = true,
    className,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref,
) {
  const n = items.length;
  const reduced = usePrefersReducedMotion();
  // `turn` is unbounded so the ring always takes the short way; the front card is turn mod n.
  const [turn, setTurn] = React.useState(() => mod(Math.round(defaultIndex), n));
  const [hold, setHold] = React.useState(false);
  const front = mod(turn, n);
  const w = Math.max(60, Number.isFinite(cardWidth) ? cardWidth : 180);
  const h = Math.max(60, Number.isFinite(cardHeight) ? cardHeight : 240);
  const radius = ringRadius(n, w, Math.max(0, gap));
  const step = n ? 360 / n : 0;
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const drag = React.useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const onChange = React.useRef(onIndexChange);
  React.useEffect(() => {
    onChange.current = onIndexChange;
  });

  const turnRef = React.useRef(turn);
  const turnBy = React.useCallback(
    (delta: number, focus = false) => {
      if (!n || !delta) return;
      const next = turnRef.current + delta;
      turnRef.current = next;
      setTurn(next);
      onChange.current?.(mod(next, n));
      if (focus) buttons.current[mod(next, n)]?.focus({ preventScroll: true });
    },
    [n],
  );
  const turnTo = (i: number, focus = false) => {
    let d = mod(i - front, n);
    if (d > n / 2) d -= n;
    turnBy(d, focus);
  };

  React.useEffect(() => {
    if (!autoplay || autoplay <= 0 || reduced || hold || n < 2) return;
    const id = window.setInterval(() => turnBy(1), Math.max(0.8, autoplay) * 1000);
    return () => window.clearInterval(id);
  }, [autoplay, reduced, hold, n, turnBy]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, () => void> = {
      ArrowLeft: () => turnBy(-1, true),
      ArrowRight: () => turnBy(1, true),
      Home: () => turnTo(0, true),
      End: () => turnTo(n - 1, true),
    };
    const run = map[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  };
  const current = items[front];
  const transition = reduced ? { duration: 0 } : springs.smooth;
  const arrow = cn(
    controlReset,
    focusRing,
    "inline-flex size-9 cursor-pointer items-center justify-center rounded-pui-full border border-pui-border bg-pui-surface text-pui-foreground shadow-pui-sm transition-colors hover:bg-pui-muted",
  );

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      data-index={front}
      data-state={autoplay > 0 && !reduced && !hold ? "playing" : "idle"}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        setHold(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHold(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setHold(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setHold(false);
      }}
      className={cn(blockReset, "flex w-full flex-col items-center gap-4", className)}
    >
      <div
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          drag.current = { x: event.clientX, id: event.pointerId, moved: false };
        }}
        onPointerMove={(event) => {
          const d = drag.current;
          if (!d || d.id !== event.pointerId) return;
          const steps = Math.trunc((d.x - event.clientX) / (w * 0.5));
          if (steps !== 0) {
            d.moved = true;
            d.x -= steps * w * 0.5;
            turnBy(steps);
          }
        }}
        onPointerUp={() => {
          // Keep `moved` until the click that follows this pointerup has been ignored.
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={() => (drag.current = null)}
        style={{ height: h + 48, perspective: Math.max(800, radius * 3.2) }}
        className={cn(blockReset, "relative flex w-full touch-pan-y select-none items-center justify-center overflow-hidden")}
      >
        <motion.ul
          initial={false}
          animate={{ rotateY: -turn * step }}
          transition={transition}
          style={{ width: w, height: h, transformStyle: "preserve-3d", translateZ: -radius }}
          className={cn(blockReset, "relative m-0 list-none p-0")}
        >
          {items.map((item, i) => {
            let k = mod(i - front, n);
            if (k > n / 2) k -= n;
            const away = Math.abs(k);
            const isFront = k === 0;
            return (
              <li
                key={item.id ?? item.title}
                aria-hidden={isFront ? undefined : true}
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  opacity: Math.max(0.25, 1 - away / Math.max(1, n / 2)),
                }}
                className={cn(blockReset, "absolute inset-0 transition-opacity duration-300")}
              >
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  tabIndex={isFront ? 0 : -1}
                  aria-label={`${item.title}, ${i + 1} of ${n}`}
                  aria-current={isFront ? "true" : undefined}
                  onKeyDown={onKeyDown}
                  onClick={() => {
                    if (drag.current?.moved) return;
                    if (!isFront) turnTo(i);
                    else onSelect?.(item, i);
                  }}
                  className={cn(
                    controlReset,
                    focusRing,
                    "relative block size-full cursor-pointer overflow-hidden rounded-pui-xl border border-pui-border bg-pui-muted shadow-pui-lg [backface-visibility:hidden]",
                  )}
                >
                  {item.src ? (
                    <img src={item.src} alt={item.alt ?? ""} draggable={false} className={cn(blockReset, "absolute inset-0 size-full object-cover")} />
                  ) : (
                    <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: GRADIENTS[i % GRADIENTS.length] }} />
                  )}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/55 to-transparent px-3 pt-8 pb-3 text-left text-sm font-semibold text-white">
                    {item.title}
                  </span>
                </button>
              </li>
            );
          })}
        </motion.ul>
      </div>
      {controls || caption ? (
        <div className={cn(blockReset, "flex items-center gap-4")}>
          {controls ? (
            <button type="button" aria-label="Previous" onClick={() => turnBy(-1)} className={arrow}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          ) : null}
          {caption && current ? (
            <div className="flex min-h-10 min-w-40 flex-col items-center text-center" aria-live="polite" aria-atomic="true">
              <span className="text-sm font-semibold text-pui-foreground">{current.title}</span>
              <span className="text-xs text-pui-muted-foreground">
                {current.description ? <>{current.description} · </> : null}
                {front + 1} of {n}
              </span>
            </div>
          ) : null}
          {controls ? (
            <button type="button" aria-label="Next" onClick={() => turnBy(1)} className={arrow}>
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
