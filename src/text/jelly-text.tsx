"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { composeEventHandlers, mergeRefs } from "../lib/compose";
import { motionTagMap } from "../lib/motion-tags";
import { splitGraphemes, splitWords } from "../lib/split";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
import { playKeyframes } from "../lib/waapi";

export interface JellyTextProps extends TextBaseProps {
  children: string;
  /** How much the letters squash and stretch, 0-2. Default 1. */
  elasticity?: number;
  /** Letters on each side that wobble along with the one under the pointer. Default 2. */
  spread?: number;
  /** Seconds for one wobble. Default 0.7. */
  duration?: number;
  /** Seconds between letters in the entrance drop. Default 0.04. */
  stagger?: number;
}

/** Squash-and-stretch keyframes at `amount` (1 = full wobble). Exported for tests and custom letters. */
export function jellyKeyframes(amount: number): Keyframe[] {
  const a = Math.max(0, amount);
  const s = (x: number, y: number) => ({ transform: `scale(${(1 + x * a).toFixed(3)}, ${(1 + y * a).toFixed(3)})` });
  return [s(0, 0), { ...s(0.3, -0.3), offset: 0.18 }, { ...s(-0.2, 0.2), offset: 0.36 }, { ...s(0.12, -0.1), offset: 0.55 }, { ...s(-0.05, 0.05), offset: 0.75 }, s(0, 0)];
}

const charsOf = (root: HTMLElement | null) => Array.from(root?.querySelectorAll<HTMLElement>("[data-jelly-char]") ?? []);

/**
 * Display text whose letters squash and stretch like jelly. Letters drop in and land with a
 * squish when the text enters the viewport, and the letter under the pointer wobbles with its
 * neighbours. For playful brand headlines, kids' and food products and launch pages. The full text
 * stays in one accessible string; reduced motion shows it still.
 */
export const JellyText = React.forwardRef<HTMLElement, JellyTextProps>(function JellyText(
  {
    children,
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    duration = 0.7,
    stagger = 0.04,
    elasticity = 1,
    spread = 2,
    className,
    onPointerOver,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const amount = Math.min(2, Math.max(0, Number.isFinite(elasticity) ? elasticity : 1));
  const ms = Math.max(0.1, duration) * 1000;

  React.useEffect(() => {
    if (!shown || reduced) return;
    charsOf(localRef.current).forEach((el, i) => {
      playKeyframes(
        el,
        [
          { transform: "translateY(-0.6em) scale(0.9, 1.15)", opacity: 0 },
          { transform: "translateY(0) scale(1, 1)", opacity: 1, offset: 0.4 },
          { transform: `translateY(0) scale(${1 + 0.3 * amount}, ${1 - 0.3 * amount})`, offset: 0.55 },
          { transform: `translateY(0) scale(${1 - 0.1 * amount}, ${1 + 0.12 * amount})`, offset: 0.75 },
          { transform: "translateY(0) scale(1, 1)", opacity: 1 },
        ],
        { duration: ms * 1.1, delay: (delay + i * Math.max(0, stagger)) * 1000, easing: "ease-out", fill: "backwards" },
      );
    });
  }, [shown, reduced, children, amount, ms, delay, stagger]);

  const wobble = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced || !shown) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-jelly-char]");
    if (!target) return;
    const all = charsOf(localRef.current);
    const at = all.indexOf(target);
    const reach = Math.max(0, Math.floor(spread));
    for (let d = -reach; d <= reach; d++) {
      const el = all[at + d];
      if (!el) continue;
      const falloff = 1 - Math.abs(d) / (reach + 1);
      playKeyframes(el, jellyKeyframes(amount * falloff), { duration: ms, delay: Math.abs(d) * 45, easing: "ease-out" });
    }
  };

  let index = 0;
  const content = splitWords(children).map((token, w) => {
    if (token.space) return token.text;
    return (
      <span key={w} className={cn(blockReset, "inline-block whitespace-nowrap")}>
        {splitGraphemes(token.text).map((char, c) => {
          index++;
          return (
            <span key={c} data-jelly-char="" className={cn(blockReset, "inline-block origin-bottom will-change-transform")}>
              {char}
            </span>
          );
        })}
      </span>
    );
  });
  const Tag = motionTagMap[as];
  return (
    <Tag
      ref={mergedRef}
      data-state={shown ? "visible" : "hidden"}
      data-letters={index}
      {...props}
      onPointerOver={composeEventHandlers(onPointerOver, wobble)}
      className={cn(blockReset, "inline-block", !shown && "opacity-0", className)}
    >
      <span className={cn(blockReset, "sr-only")}>{children}</span>
      <span aria-hidden="true" className={cn(blockReset, "whitespace-pre-wrap")}>
        {content}
      </span>
    </Tag>
  );
});
