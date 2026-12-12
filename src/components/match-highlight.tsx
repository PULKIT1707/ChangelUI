"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { durations, easings } from "../lib/motion";
import { blockReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface MatchHighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The text to show. */
  text: string;
  /** What the user typed. A string is split into words unless `mode` is "phrase". */
  query: string | readonly string[];
  /** "words" highlights each word anywhere; "phrase" only the exact phrase. Default "words". */
  mode?: "words" | "phrase";
  /** Match "café" when typing "cafe". Default true. */
  ignoreAccents?: boolean;
  /** Default false. */
  caseSensitive?: boolean;
  /** Ignore words shorter than this. Default 1. */
  minLength?: number;
  /** Extra classes for each <mark>. */
  markClassName?: string;
}

/** A character-by-character fold that keeps a map back to the original string. */
function fold(text: string, ignoreAccents: boolean, caseSensitive: boolean) {
  let folded = "";
  const map: number[] = [];
  let index = 0;
  for (const char of text) {
    let f = ignoreAccents ? char.normalize("NFD").replace(/\p{M}/gu, "") : char;
    if (!caseSensitive) f = f.toLowerCase();
    for (let i = 0; i < f.length; i++) map.push(index);
    folded += f;
    index += char.length;
  }
  map.push(index);
  return { folded, map };
}

/**
 * Returns sorted, merged [start, end) ranges of `text` that match `terms`, ignoring accents and
 * case by default. Useful for custom renderers; MatchHighlight uses it internally.
 */
export function findMatchRanges(
  text: string,
  terms: readonly string[],
  { ignoreAccents = true, caseSensitive = false }: { ignoreAccents?: boolean; caseSensitive?: boolean } = {},
): [number, number][] {
  const { folded, map } = fold(text, ignoreAccents, caseSensitive);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    const needle = fold(term, ignoreAccents, caseSensitive).folded;
    if (!needle) continue;
    let from = folded.indexOf(needle);
    while (from !== -1) {
      ranges.push([map[from] ?? 0, map[from + needle.length] ?? text.length]);
      from = folded.indexOf(needle, from + 1);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

/**
 * Highlights what the user searched for inside result text: every word, in any order, accent- and
 * case-insensitive, with overlapping matches merged into one <mark>. New matches sweep in like a
 * highlighter pen.
 */
export const MatchHighlight = React.forwardRef<HTMLSpanElement, MatchHighlightProps>(function MatchHighlight(
  { text, query, mode = "words", ignoreAccents = true, caseSensitive = false, minLength = 1, markClassName, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const terms = React.useMemo(() => {
    const list = typeof query === "string" ? (mode === "phrase" ? [query.trim()] : query.split(/\s+/)) : [...query];
    return list.filter((t) => t.trim().length >= Math.max(1, minLength));
  }, [query, mode, minLength]);
  const ranges = React.useMemo(
    () => findMatchRanges(text, terms, { ignoreAccents, caseSensitive }),
    [text, terms, ignoreAccents, caseSensitive],
  );

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end]) => {
    if (start > cursor) parts.push(text.slice(cursor, start));
    const slice = text.slice(start, end);
    parts.push(
      <motion.mark
        key={`${start}-${slice}`}
        initial={reduced ? false : { backgroundSize: "0% 100%" }}
        animate={{ backgroundSize: "100% 100%" }}
        transition={{ duration: durations.base, ease: easings.out }}
        className={cn(
          blockReset,
          "rounded-[3px] bg-transparent bg-[image:linear-gradient(var(--pui-highlight),var(--pui-highlight))] bg-no-repeat px-px text-inherit [box-decoration-break:clone]",
          markClassName,
        )}
      >
        {slice}
      </motion.mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));

  return (
    <span ref={ref} data-matches={ranges.length} {...props} className={cn(blockReset, className)}>
      {parts}
    </span>
  );
});
