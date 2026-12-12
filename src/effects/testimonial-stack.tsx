"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TestimonialStackItem {
  /** Stable key. Defaults to the name. */
  id?: string;
  quote: string;
  name: string;
  /** Job title, company or any second line. */
  role?: React.ReactNode;
  /** Portrait URL. Without one, a theme gradient with initials fills the card. */
  src?: string;
  /** Alt text for the portrait. Default "" (the name is printed next to it). */
  alt?: string;
}
export interface TestimonialStackProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  items: TestimonialStackItem[];
  /** Controlled index of the testimonial in front. */
  index?: number;
  /** Starting index when uncontrolled. Default 0. */
  defaultIndex?: number;
  /** Called with the new index after Previous, Next, arrow keys or autoplay. */
  onIndexChange?: (index: number) => void;
  /** Milliseconds between automatic advances. 0 turns autoplay off. Default 0. */
  autoplay?: number;
}
const TILTS = [-7, 5, -3, 8, -5, 3] as const;
const GRADIENTS = [
  "linear-gradient(150deg,var(--pui-chart-1),var(--pui-chart-3))",
  "linear-gradient(150deg,var(--pui-chart-2),var(--pui-chart-5))",
  "linear-gradient(150deg,var(--pui-chart-4),var(--pui-chart-6))",
  "linear-gradient(150deg,var(--pui-chart-7),var(--pui-chart-2))",
  "linear-gradient(150deg,var(--pui-chart-8),var(--pui-chart-1))",
] as const;
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
const navButton = cn(
  controlReset,
  focusRing,
  "inline-flex size-10 items-center justify-center rounded-full border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm",
  "transition-colors hover:bg-pui-muted",
);
/**
 * Testimonials as a stack of slightly turned portrait cards. The front card names the speaker while
 * the quote blurs in word by word; Previous, Next, arrow keys or autoplay deal the next card forward.
 * Autoplay pauses on hover, focus or the pause button and is off under reduced motion.
 */
export const TestimonialStack = React.forwardRef<HTMLElement, TestimonialStackProps>(function TestimonialStack(
  { items, index, defaultIndex = 0, onIndexChange, autoplay = 0, className, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const n = items.length;
  const [inner, setInner] = React.useState(defaultIndex);
  const raw = index ?? inner;
  const active = n > 0 ? ((raw % n) + n) % n : 0;
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const go = React.useCallback(
    (to: number) => {
      if (n === 0) return;
      const next = ((to % n) + n) % n;
      if (index === undefined) setInner(next);
      onIndexChange?.(next);
    },
    [index, n, onIndexChange],
  );
  const playing = autoplay > 0 && !reduced && n > 1 && !paused && !hovered && !focused;
  React.useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => go(active + 1), autoplay);
    return () => window.clearTimeout(id);
  }, [playing, autoplay, active, go]);
  const arrows = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else return;
    e.preventDefault();
  };
  const current = items[active];
  const words = current ? current.quote.split(/\s+/).filter(Boolean) : [];
  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      data-state={playing ? "playing" : "still"}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        setHovered(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setHovered(false);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        setFocused(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      className={cn(blockReset, "grid w-full items-center gap-8 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:gap-12", className)}
    >
      <ul aria-hidden="true" className={cn(listReset, "relative mx-auto aspect-[4/5] w-full max-w-60")}>
        {items.map((item, i) => {
          const depth = (i - active + n) % n;
          const front = depth === 0;
          const shown = Math.min(depth, 3);
          return (
            <motion.li
              key={item.id ?? item.name}
              initial={false}
              animate={{
                rotate: front ? 0 : TILTS[i % TILTS.length]!,
                scale: 1 - shown * 0.05,
                y: -shown * 10,
                opacity: depth > 3 ? 0 : 1,
              }}
              transition={reduced ? { duration: 0 } : springs.smooth}
              style={{ zIndex: n - depth }}
              className={cn(blockReset, "absolute inset-0 overflow-hidden rounded-pui-xl border border-pui-border shadow-pui-lg")}
            >
              {item.src ? (
                <img src={item.src} alt={item.alt ?? ""} draggable={false} className="block size-full object-cover" />
              ) : (
                <span
                  className="flex size-full items-center justify-center text-5xl font-semibold tracking-tight text-white"
                  style={{ background: GRADIENTS[i % GRADIENTS.length] }}
                >
                  {initials(item.name)}
                </span>
              )}
            </motion.li>
          );
        })}
      </ul>
      {current ? (
        <div className={cn(blockReset, "flex min-w-0 flex-col gap-5")}>
          <figure
            aria-live={playing ? "off" : "polite"}
            aria-roledescription="slide"
            aria-label={`${active + 1} of ${n}`}
            className={cn(blockReset, "flex flex-col gap-4")}
          >
            <div>
              <p className={cn(blockReset, "text-lg font-semibold text-pui-foreground")}>{current.name}</p>
              {current.role ? <p className={cn(blockReset, "text-sm text-pui-muted-foreground")}>{current.role}</p> : null}
            </div>
            <blockquote key={current.id ?? current.name} className={cn(blockReset, "text-xl leading-relaxed text-pui-foreground sm:text-2xl")}>
              {reduced
                ? `“${current.quote}”`
                : words.map((word, w) => (
                    <motion.span
                      key={w}
                      className="inline-block"
                      initial={{ opacity: 0, y: 6, filter: "blur(8px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ duration: 0.25, delay: Math.min(w, 40) * 0.025, ease: "easeOut" }}
                    >
                      {w === 0 ? "“" : ""}
                      {word}
                      {w === words.length - 1 ? "”" : ""}
                      {w < words.length - 1 ? "\u00a0" : ""}
                    </motion.span>
                  ))}
            </blockquote>
          </figure>
          {n > 1 ? (
            <div className={cn(blockReset, "flex items-center gap-3")}>
              <button type="button" aria-label="Previous testimonial" className={navButton} onKeyDown={arrows} onClick={() => go(active - 1)}>
                <ChevronLeftIcon aria-hidden="true" className="size-4" />
              </button>
              <button type="button" aria-label="Next testimonial" className={navButton} onKeyDown={arrows} onClick={() => go(active + 1)}>
                <ChevronRightIcon aria-hidden="true" className="size-4" />
              </button>
              {autoplay > 0 && !reduced ? (
                <button
                  type="button"
                  className={cn(controlReset, focusRing, "rounded-pui-md px-2 py-1 text-sm text-pui-muted-foreground hover:text-pui-foreground")}
                  onClick={() => setPaused((p) => !p)}
                >
                  {paused ? "Play" : "Pause"}
                </button>
              ) : null}
              <span className="ml-auto text-sm tabular-nums text-pui-muted-foreground">
                {active + 1} / {n}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
});
