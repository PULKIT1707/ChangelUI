"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset } from "../lib/styles";
import type { TextTag } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface TrueFocusProps extends React.HTMLAttributes<HTMLElement> {
  /** The phrase. Split on whitespace unless `words` is given. */
  children: string;
  /** Explicit focus groups, such as ["Plan.", "Build together.", "Ship."]. Must join back to `children`. */
  words?: string[];
  /** Rendered tag. Default "span". */
  as?: TextTag;
  /** "auto" walks the words on a timer and follows the pointer; "hover" only follows the pointer. Default "auto". */
  mode?: "auto" | "hover";
  /** Seconds each word stays in focus in "auto" mode. Default 1.8. */
  interval?: number;
  /** Blur on the words out of focus, in px. Default 4. */
  blur?: number;
  /** Opacity of the words out of focus, 0-1. Default 0.5. */
  dimOpacity?: number;
  /** Classes for the corner frame. Default the primary color. */
  frameClassName?: string;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const PAD = 6;
const CORNER = "absolute size-2.5 border-current";

/**
 * A phrase read one word at a time: the word in focus is sharp inside a corner frame that glides
 * between words, the rest blur and dim. Pauses off screen and while hovered.
 */
export const TrueFocus = React.forwardRef<HTMLElement, TrueFocusProps>(function TrueFocus(
  {
    children,
    words,
    as = "span",
    mode = "auto",
    interval = 1.8,
    blur = 4,
    dimOpacity = 0.5,
    frameClassName,
    className,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const reduced = usePrefersReducedMotion();
  const inView = useInViewTrigger(localRef, { trigger: "inView", once: false });
  const groups = React.useMemo(() => (words?.length ? words : children.split(/\s+/).filter(Boolean)), [words, children]);
  const wordRefs = React.useRef<Array<HTMLSpanElement | null>>([]);
  const [active, setActive] = React.useState<number | null>(mode === "auto" ? 0 : null);
  const [hovering, setHovering] = React.useState(false);
  const [box, setBox] = React.useState<Box | null>(null);
  const current = active !== null && active < groups.length ? active : null;

  // Walk the words while visible, not hovered and motion is allowed.
  React.useEffect(() => {
    if (mode !== "auto" || reduced || hovering || !inView || groups.length < 2) return;
    const ms = Math.max(0.3, Number.isFinite(interval) ? interval : 1.8) * 1000;
    const id = window.setInterval(() => setActive((i) => ((i ?? -1) + 1) % groups.length), ms);
    return () => window.clearInterval(id);
  }, [mode, reduced, hovering, inView, groups.length, interval]);

  // Measure the focused word relative to the root; re-measure when the root resizes or fonts load.
  useIsomorphicLayoutEffect(() => {
    const root = localRef.current;
    if (!root || current === null) {
      setBox(null);
      return;
    }
    const measure = () => {
      const el = wordRefs.current[current];
      if (!el) return;
      setBox({ x: el.offsetLeft - PAD, y: el.offsetTop - PAD / 2, width: el.offsetWidth + PAD * 2, height: el.offsetHeight + PAD });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [current, groups]);

  const amount = Math.max(0, Number.isFinite(blur) ? blur : 4);
  const Tag = as as "span";
  return (
    <Tag
      ref={mergedRef}
      data-mode={mode}
      data-state={reduced ? "static" : "animated"}
      {...props}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovering(false);
        if (mode === "hover") setActive(null);
      }}
      className={cn(blockReset, "relative inline-block", className)}
    >
      <span className={cn(blockReset, "sr-only")}>{children}</span>
      <span aria-hidden="true" className={cn(blockReset, "inline")}>
        {groups.map((word, i) => {
          const dimmed = !reduced && current !== null && current !== i;
          return (
            <React.Fragment key={i}>
              {i > 0 ? " " : null}
              <span
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                data-focused={current === i ? "" : undefined}
                onPointerEnter={() => {
                  setHovering(true);
                  setActive(i);
                }}
                style={{ filter: dimmed ? `blur(${amount}px)` : "blur(0px)", opacity: dimmed ? dimOpacity : 1 }}
                className={cn(
                  blockReset,
                  "inline-block whitespace-nowrap transition-[filter,opacity] duration-500 ease-out motion-reduce:transition-none",
                )}
              >
                {word}
              </span>
            </React.Fragment>
          );
        })}
      </span>
      {!reduced && box ? (
        <motion.span
          aria-hidden="true"
          data-true-focus-frame=""
          initial={false}
          animate={{ x: box.x, y: box.y, width: box.width, height: box.height }}
          transition={springs.smooth}
          className={cn(blockReset, "pointer-events-none absolute left-0 top-0 text-pui-primary", frameClassName)}
        >
          <span className={cn(CORNER, "start-0 top-0 rounded-ss-[3px] border-s-2 border-t-2")} />
          <span className={cn(CORNER, "end-0 top-0 rounded-se-[3px] border-e-2 border-t-2")} />
          <span className={cn(CORNER, "start-0 bottom-0 rounded-es-[3px] border-s-2 border-b-2")} />
          <span className={cn(CORNER, "end-0 bottom-0 rounded-ee-[3px] border-e-2 border-b-2")} />
        </motion.span>
      ) : null}
    </Tag>
  );
});
