"use client";
import * as React from "react";
import { cssEasing } from "../hooks/motion-presets";
import { cn } from "../lib/cn";
import { splitGraphemes, splitWords } from "../lib/split";
import { blockReset } from "../lib/styles";
import type { TextTag } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface LetterSwapProps extends React.HTMLAttributes<HTMLElement> {
  /** The label. Meant for short text: nav links, buttons, menu items. */
  children: string;
  /** Rendered tag. Default "span". */
  as?: TextTag;
  /** Seconds each letter takes to roll. Default 0.35. */
  duration?: number;
  /** Seconds between neighbouring letters. Default 0.025. */
  stagger?: number;
  /** Where the roll starts. Default "start". */
  from?: "start" | "end" | "center";
  /** Letters roll up (the copy comes from below) or down. Default "up". */
  direction?: "up" | "down";
  /** Forces the swapped state, for a parent that tracks its own hover or selection. */
  active?: boolean;
  /** Classes for the incoming copy only, such as an accent color or italics. */
  swapClassName?: string;
}

// Literal class lists so Tailwind sees every variant. The roll fires on the root's own hover, on
// `active`, and when the closest link or button is hovered or keyboard-focused.
const ROLL = {
  up: "group-hover/ls:-translate-y-full group-data-[state=active]/ls:-translate-y-full [:is(a,button,[role=button],[role=menuitem]):is(:hover,:focus-visible)_&]:-translate-y-full",
  down: "group-hover/ls:translate-y-full group-data-[state=active]/ls:translate-y-full [:is(a,button,[role=button],[role=menuitem]):is(:hover,:focus-visible)_&]:translate-y-full",
} as const;
const COPY = { up: "top-full", down: "bottom-full" } as const;

function delayIndex(i: number, count: number, from: LetterSwapProps["from"]): number {
  if (from === "end") return count - 1 - i;
  if (from === "center") return Math.abs(i - (count - 1) / 2);
  return i;
}

/**
 * A label whose letters roll out and a copy rolls in, one after another, when it (or the link or
 * button around it) is hovered or focused. Pure CSS transitions: no JavaScript runs per frame.
 */
export const LetterSwap = React.forwardRef<HTMLElement, LetterSwapProps>(function LetterSwap(
  {
    children,
    as = "span",
    duration = 0.35,
    stagger = 0.025,
    from = "start",
    direction = "up",
    active,
    swapClassName,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const tokens = splitWords(children);
  const count = tokens.reduce((n, token) => n + (token.space ? 0 : splitGraphemes(token.text).length), 0);
  const easing = cssEasing("out");
  const time = Math.max(0, Number.isFinite(duration) ? duration : 0.35);
  const step = Math.max(0, Number.isFinite(stagger) ? stagger : 0.025);
  let index = 0;
  const Tag = as as "span";
  return (
    <Tag
      ref={ref}
      data-state={active ? "active" : "idle"}
      data-direction={direction}
      {...props}
      className={cn(
        blockReset,
        "group/ls relative inline-block whitespace-nowrap",
        // clip-path (not overflow) hides the waiting copy without moving the text baseline.
        !reduced && "[clip-path:inset(0_-0.2em)]",
        className,
      )}
    >
      <span className={cn(blockReset, "sr-only")}>{children}</span>
      <span aria-hidden="true" className={cn(blockReset, "whitespace-pre")}>
        {reduced
          ? children
          : tokens.map((token, w) => {
              if (token.space) return token.text;
              return (
                <span key={w} className={cn(blockReset, "inline-block")}>
                  {splitGraphemes(token.text).map((char, c) => {
                    const delay = delayIndex(index++, count, from) * step;
                    return (
                      <span
                        key={c}
                        data-letter-swap-char=""
                        style={{ transitionDuration: `${time}s`, transitionDelay: `${delay.toFixed(3)}s`, transitionTimingFunction: easing }}
                        className={cn(
                          blockReset,
                          "relative inline-block transition-[translate] will-change-transform motion-reduce:transition-none",
                          ROLL[direction],
                        )}
                      >
                        {char}
                        <span className={cn(blockReset, "absolute start-0", COPY[direction], swapClassName)}>{char}</span>
                      </span>
                    );
                  })}
                </span>
              );
            })}
      </span>
    </Tag>
  );
});
