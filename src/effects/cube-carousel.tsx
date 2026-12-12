"use client";
import { motion } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface CubeCarouselProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
> {
  /** One face per child. 4 children make a cube; other counts make a prism. */
  children: React.ReactNode;
  /** Controlled face index. */
  index?: number;
  /** Default 0. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Face width in px. Default 320. */
  width?: number;
  /** Face height in px. Default 220. */
  height?: number;
  /** Accessible name of the carousel. Default "Showcase". */
  label?: string;
  /** Show the previous/next buttons and dots. Default true. */
  controls?: boolean;
  /** Default "Previous face". */
  prevLabel?: string;
  /** Default "Next face". */
  nextLabel?: string;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(blockReset, "size-4", flip && "rotate-180")}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 3.5 5.5 8l4.5 4.5" />
    </svg>
  );
}

/**
 * CSS-3D carousel that turns a cube (or prism) between faces: buttons, dots, arrow keys and swipe.
 * Always turns the short way round, shades the faces turning away and announces the active face.
 */
export const CubeCarousel = React.forwardRef<HTMLDivElement, CubeCarouselProps>(function CubeCarousel(
  {
    children,
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    width = 320,
    height = 220,
    label = "Showcase",
    controls = true,
    prevLabel = "Previous face",
    nextLabel = "Next face",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const faces = React.Children.toArray(children);
  const count = Math.max(faces.length, 1);
  const [rawIndex, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
    name: "index",
  });
  const index = mod(Math.round(rawIndex) || 0, count);
  // Cumulative turn count so the cube keeps rotating forward past the last face.
  const [turn, setTurn] = React.useState(index);
  const [seen, setSeen] = React.useState(index);
  if (seen !== index) {
    let d = mod(index - seen, count);
    if (d > count / 2) d -= count;
    setSeen(index);
    setTurn(turn + d);
  }
  const angle = 360 / count;
  const apothem = count >= 3 ? width / 2 / Math.tan(Math.PI / count) : count === 2 ? 0.5 : 0;
  const go = (dir: number) => setIndex(mod(index + dir, count));
  const startX = React.useRef<number | null>(null);
  const transition = reduced ? { duration: 0 } : springs.smooth;

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      {...props}
      className={cn(blockReset, "inline-flex flex-col items-center gap-4", className)}
    >
      {/* eslint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions -- role="application" is the arrow-key and swipe surface */}
      <div
        tabIndex={0}
        role="application"
        aria-roledescription="3D carousel"
        aria-label={`${label}: use the arrow keys to turn`}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(-1);
          } else if (event.key === "Home") {
            event.preventDefault();
            setIndex(0);
          } else if (event.key === "End") {
            event.preventDefault();
            setIndex(count - 1);
          }
        }}
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (startX.current === null) return;
          const dx = event.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
        style={{ width, height, perspective: Math.max(width, height) * 3 }}
        className={cn(blockReset, "relative touch-pan-y select-none rounded-pui-xl", focusRing)}
      >
        <motion.div
          initial={false}
          animate={{ rotateY: -turn * angle }}
          transition={transition}
          style={{ z: -apothem, transformStyle: "preserve-3d" }}
          className={cn(blockReset, "absolute inset-0")}
        >
          {faces.map((face, i) => {
            const active = i === index;
            return (
              <div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={active ? undefined : true}
                data-active={active ? "" : undefined}
                style={{ transform: `rotateY(${i * angle}deg) translateZ(${apothem}px)`, backfaceVisibility: "hidden" }}
                className={cn(
                  blockReset,
                  "absolute inset-0 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-foreground shadow-pui-lg",
                )}
              >
                {face}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: active ? 0 : 0.35 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.3 }}
                  className={cn(blockReset, "pointer-events-none absolute inset-0 bg-pui-foreground")}
                />
              </div>
            );
          })}
        </motion.div>
      </div>
      {/* eslint-enable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions */}
      {controls && count > 1 ? (
        <div className={cn(blockReset, "flex items-center gap-3")}>
          <button
            type="button"
            aria-label={prevLabel}
            onClick={() => go(-1)}
            className={cn(
              controlReset,
              "grid size-9 cursor-pointer place-items-center rounded-pui-full border border-pui-border bg-pui-background text-pui-foreground hover:bg-pui-muted",
              focusRing,
            )}
          >
            <Chevron />
          </button>
          <div className={cn(blockReset, "flex items-center gap-1.5")}>
            {faces.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to face ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => setIndex(i)}
                className={cn(
                  controlReset,
                  "h-2 cursor-pointer rounded-pui-full transition-all duration-200",
                  i === index ? "w-6 bg-pui-primary" : "w-2 bg-pui-border hover:bg-pui-muted-foreground",
                  focusRing,
                )}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={nextLabel}
            onClick={() => go(1)}
            className={cn(
              controlReset,
              "grid size-9 cursor-pointer place-items-center rounded-pui-full border border-pui-border bg-pui-background text-pui-foreground hover:bg-pui-muted",
              focusRing,
            )}
          >
            <Chevron flip />
          </button>
        </div>
      ) : null}
      <span aria-live="polite" className={cn(blockReset, "sr-only")}>
        {`Face ${index + 1} of ${count}`}
      </span>
    </div>
  );
});
