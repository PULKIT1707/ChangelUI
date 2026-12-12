"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { motionTagMap } from "../lib/motion-tags";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

/** A paper color and the ink that stays readable on it. */
export interface RansomSwatch {
  paper: string;
  ink: string;
}

export interface RansomTextProps extends Omit<TextBaseProps, "children"> {
  /** The words. Plain text, so every letter gets its own cut-out. */
  children: string;
  /** Changes the cut-outs; the same seed always gives the same look (server and client). Default 7. */
  seed?: number;
  /** Paper and ink pairs to pick from. Default a mix of theme tokens with readable contrast. */
  swatches?: readonly RansomSwatch[];
  /** Largest tilt of a cut-out, in degrees (0..20). Default 8. */
  tilt?: number;
  /** Mix serif, sans and mono letters. Default true. */
  mixFonts?: boolean;
  /** Seconds between letters as they are pasted in. Default 0.045. */
  stagger?: number;
  /** Cut-outs wiggle on hover. Default true. */
  wiggle?: boolean;
}

const DEFAULT_SWATCHES: readonly RansomSwatch[] = [
  { paper: "var(--pui-foreground)", ink: "var(--pui-background)" },
  { paper: "var(--pui-surface)", ink: "var(--pui-foreground)" },
  { paper: "var(--pui-primary)", ink: "var(--pui-primary-foreground)" },
  { paper: "var(--pui-warning)", ink: "var(--pui-warning-foreground)" },
  { paper: "var(--pui-danger)", ink: "var(--pui-danger-foreground)" },
  { paper: "var(--pui-muted)", ink: "var(--pui-foreground)" },
  { paper: "var(--pui-success)", ink: "var(--pui-success-foreground)" },
  { paper: "var(--pui-info)", ink: "var(--pui-info-foreground)" },
];

const FONTS = ["font-serif", "font-sans", "font-mono"] as const;
const WEIGHTS = ["font-normal", "font-bold", "font-black"] as const;

export interface RansomCut {
  ch: string;
  swatch: number;
  font: number;
  weight: number;
  upper: boolean;
  rotate: number;
  lift: number;
  /** Corner radius in px, so the edges look hand cut. */
  radius: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);

/** The deterministic cut-out for every non-space letter. Neighbours never share a swatch. */
export function ransomCuts(text: string, seed: number, swatchCount: number, tilt: number): RansomCut[] {
  const rand = mulberry32(Math.round(seed) * 7919 + 13);
  const n = Math.max(1, swatchCount);
  const t = clamp(tilt, 0, 20);
  let prev = -1;
  return Array.from(text).map((ch) => {
    let swatch = Math.floor(rand() * n);
    if (n > 1 && swatch === prev) swatch = (swatch + 1) % n;
    prev = swatch;
    return {
      ch,
      swatch,
      font: Math.floor(rand() * FONTS.length),
      weight: Math.floor(rand() * WEIGHTS.length),
      upper: rand() > 0.45,
      rotate: Math.round((rand() * 2 - 1) * t * 10) / 10,
      lift: Math.round((rand() * 2 - 1) * 4) / 100,
      radius: Math.round(rand() * 5),
    };
  });
}

/**
 * Ransom-note lettering: every letter is a cut-out on its own paper, in a mix of fonts, cases and
 * tilts, pasted in one by one. Seeded, so it renders the same on the server and the client, and
 * every swatch pairs a paper with an ink that stays readable. The element reads as the plain text.
 */
export const RansomText = React.forwardRef<HTMLElement, RansomTextProps>(function RansomText(
  {
    as = "p",
    trigger = "inView",
    once = true,
    delay = 0,
    children,
    seed = 7,
    swatches = DEFAULT_SWATCHES,
    tilt = 8,
    mixFonts = true,
    stagger = 0.045,
    wiggle = true,
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const shown = active || reduced;
  const text = typeof children === "string" ? children : String(children ?? "");
  const pal = swatches.length ? swatches : DEFAULT_SWATCHES;
  const cuts = React.useMemo(() => ransomCuts(text, seed, pal.length, tilt), [text, seed, pal.length, tilt]);
  const words = React.useMemo(() => {
    const out: { start: number; cuts: RansomCut[] }[] = [];
    let i = 0;
    for (const w of text.split(/(\s+)/)) {
      const len = Array.from(w).length;
      if (w.trim()) out.push({ start: i, cuts: cuts.slice(i, i + len) });
      i += len;
    }
    return out;
  }, [text, cuts]);
  const MotionTag = motionTagMap[as];
  return (
    <MotionTag
      ref={mergedRef}
      aria-label={text}
      data-state={shown ? "visible" : "hidden"}
      {...props}
      className={cn(blockReset, "flex flex-wrap items-center gap-x-[0.45em] gap-y-[0.2em] leading-none", className)}
    >
      {words.map((w) => (
        <span key={w.start} aria-hidden="true" className={cn(blockReset, "inline-flex items-center whitespace-nowrap")}>
          {w.cuts.map((c, j) => {
            const i = w.start + j;
            const s = pal[c.swatch % pal.length]!;
            return (
              <motion.span
                key={i}
                className={cn(
                  blockReset,
                  "-mx-[0.02em] inline-block px-[0.14em] py-[0.08em] shadow-[0_1px_2px_color-mix(in_oklab,var(--pui-foreground)_25%,transparent)]",
                  mixFonts ? FONTS[c.font] : null,
                  WEIGHTS[c.weight],
                )}
                style={{ background: s.paper, color: s.ink, borderRadius: c.radius, y: `${c.lift * 100}%` }}
                initial={reduced ? false : { opacity: 0, scale: 1.6, rotate: c.rotate * 3 }}
                animate={shown ? { opacity: 1, scale: 1, rotate: c.rotate } : { opacity: 0, scale: 1.6, rotate: c.rotate * 3 }}
                whileHover={wiggle && !reduced ? { rotate: -c.rotate, scale: 1.12, transition: springs.wobbly } : undefined}
                transition={reduced ? { duration: 0 } : { ...springs.bouncy, delay: delay + i * stagger }}
              >
                {c.upper ? c.ch.toUpperCase() : c.ch.toLowerCase()}
              </motion.span>
            );
          })}
        </span>
      ))}
    </MotionTag>
  );
});
