"use client";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { ChevronLeftIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface IntroSlide {
  id?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Illustration or image area above the text. */
  media?: React.ReactNode;
}

export interface IntroCarouselProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  slides: IntroSlide[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Called by the button on the last slide. */
  onFinish?: () => void;
  /** Called by Skip. Without it, Skip jumps to the last slide. */
  onSkip?: () => void;
  /** Accessible name of the carousel. Default "Welcome tour". */
  label?: string;
  nextLabel?: string;
  backLabel?: string;
  skipLabel?: string;
  finishLabel?: string;
  /** Hides Skip. Default false. */
  hideSkip?: boolean;
}

/**
 * Welcome slides for a first-run experience: an illustration, a short title and one sentence per
 * slide, with progress segments, Back / Next, Skip and a final call to action. It works with swipe,
 * arrow keys and buttons, tells screen readers which slide is showing, and Skip never loses the
 * last slide's call to action.
 */
export const IntroCarousel = React.forwardRef<HTMLElement, IntroCarouselProps>(function IntroCarousel(
  {
    slides,
    index,
    defaultIndex = 0,
    onIndexChange,
    onFinish,
    onSkip,
    label = "Welcome tour",
    nextLabel = "Next",
    backLabel = "Back",
    skipLabel = "Skip",
    finishLabel = "Get started",
    hideSkip = false,
    className,
    ...props
  },
  forwardedRef,
) {
  const reduced = usePrefersReducedMotion();
  const autoId = React.useId();
  const [rawCurrent, setCurrent] = useControllableState({
    value: index,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
    name: "IntroCarousel",
  });
  const count = slides.length;
  const current = Math.max(0, Math.min(count - 1, rawCurrent));
  const [direction, setDirection] = React.useState(1);
  const last = current === count - 1;
  const slide = slides[current];

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(count - 1, next));
    if (clamped === current) return;
    setDirection(clamped > current ? 1 : -1);
    setCurrent(clamped);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -60) go(current + 1);
    else if (swipe > 60) go(current - 1);
  };

  // Arrow keys anywhere inside the carousel (except form fields) change the slide.
  const goRef = useLatestRef(go);
  const currentRef = useLatestRef(current);
  const rootRef = React.useRef<HTMLElement | null>(null);
  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      goRef.current(currentRef.current + (event.key === "ArrowRight" ? 1 : -1));
    };
    root.addEventListener("keydown", onKey);
    return () => root.removeEventListener("keydown", onKey);
  }, [goRef, currentRef]);

  if (!slide) return null;
  const distance = reduced ? 0 : 48;

  return (
    <section
      ref={setRef}
      aria-roledescription="carousel"
      aria-label={label}
      {...props}
      className={cn(
        blockReset,
        "relative flex w-full max-w-sm flex-col overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-[var(--pui-shadow-md)]",
        className,
      )}
    >
      <div className={cn(blockReset, "flex items-center gap-1.5 px-5 pt-5")}>
        {slides.map((s, i) => (
          <button
            key={s.id ?? i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === current ? "step" : undefined}
            aria-controls={`${autoId}-slide`}
            onClick={() => go(i)}
            className={cn(
              controlReset,
              focusRing,
              "relative h-1.5 flex-1 cursor-pointer overflow-hidden rounded-pui-full bg-pui-muted",
            )}
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scaleX: i <= current ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              className={cn(blockReset, "absolute inset-0 origin-left rounded-pui-full bg-pui-primary rtl:origin-right")}
            />
          </button>
        ))}
        {!hideSkip && !last ? (
          <button
            type="button"
            onClick={() => (onSkip ? onSkip() : go(count - 1))}
            className={cn(
              controlReset,
              focusRing,
              "ms-2 cursor-pointer rounded-pui-md px-1.5 py-0.5 text-xs font-medium text-pui-muted-foreground hover:text-pui-foreground",
            )}
          >
            {skipLabel}
          </button>
        ) : null}
      </div>
      <div
        id={`${autoId}-slide`}
        aria-live="polite"
        className={cn(blockReset, "relative grid min-h-80 overflow-hidden")}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={slide.id ?? current}
            role="group"
            aria-roledescription="slide"
            aria-label={`${current + 1} of ${count}`}
            custom={direction}
            initial={{ opacity: 0, x: direction * distance }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * distance }}
            transition={reduced ? { duration: 0.15 } : springs.layout}
            drag={reduced ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            className={cn(blockReset, "flex cursor-grab touch-pan-y flex-col gap-4 px-6 pt-6 pb-2 active:cursor-grabbing")}
          >
            {slide.media ? (
              <div
                className={cn(
                  blockReset,
                  "pointer-events-none grid h-44 place-items-center overflow-hidden rounded-pui-lg bg-pui-muted/60 select-none",
                )}
              >
                {slide.media}
              </div>
            ) : null}
            <div className={cn(blockReset, "flex flex-col gap-1.5 text-center")}>
              <h2 className={cn(blockReset, "text-lg font-semibold leading-snug")}>{slide.title}</h2>
              {slide.description ? (
                <p className={cn(blockReset, "text-sm text-pui-muted-foreground")}>{slide.description}</p>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className={cn(blockReset, "flex items-center gap-2 px-5 pt-2 pb-5")}>
        {current > 0 ? (
          <button
            type="button"
            onClick={() => go(current - 1)}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex h-10 cursor-pointer items-center gap-1 rounded-pui-lg px-3 text-sm font-medium text-pui-foreground hover:bg-pui-muted",
            )}
          >
            <ChevronLeftIcon className="size-4 rtl:rotate-180" />
            {backLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => (last ? onFinish?.() : go(current + 1))}
          className={cn(
            controlReset,
            focusRing,
            "ms-auto inline-flex h-10 cursor-pointer items-center justify-center rounded-pui-lg bg-pui-primary px-5 text-sm font-semibold text-pui-primary-foreground shadow-[inset_0_1px_0_var(--pui-solid-highlight),var(--pui-shadow-xs)] transition-[width] hover:bg-pui-primary/90",
            last && "flex-1",
          )}
        >
          {last ? finishLabel : nextLabel}
        </button>
      </div>
    </section>
  );
});
