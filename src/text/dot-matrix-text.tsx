"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { blockReset } from "../lib/styles";
import type { TextBaseProps } from "../lib/types";
import { useInViewTrigger } from "../lib/use-in-view-trigger";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface DotMatrixTextProps extends Omit<TextBaseProps, "children"> {
  /** The text to show. Letters are upper-cased; unknown characters show as "?". */
  children: string | number;
  /** Dot diameter in px. Default 6. */
  dotSize?: number;
  /** Space between dots in px. Default 2. */
  gap?: number;
  /** Opacity of the unlit dots. Default 0.12. */
  unlit?: number;
  /** Soft LED glow around lit dots. Default true. */
  glow?: boolean;
  /** Milliseconds between columns when the board scans in a new value. Default 12. */
  scan?: number;
}

// 5x7 glyphs, rows top to bottom, "#" lit. Original bitmaps drawn for this component.
const FONT: Record<string, string> = {
  A: ".###. #...# #...# ##### #...# #...# #...#",
  B: "####. #...# #...# ####. #...# #...# ####.",
  C: ".###. #...# #.... #.... #.... #...# .###.",
  D: "####. #...# #...# #...# #...# #...# ####.",
  E: "##### #.... #.... ####. #.... #.... #####",
  F: "##### #.... #.... ####. #.... #.... #....",
  G: ".###. #...# #.... #.### #...# #...# .####",
  H: "#...# #...# #...# ##### #...# #...# #...#",
  I: ".###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.",
  J: "..### ...#. ...#. ...#. ...#. #..#. .##..",
  K: "#...# #..#. #.#.. ##... #.#.. #..#. #...#",
  L: "#.... #.... #.... #.... #.... #.... #####",
  M: "#...# ##.## #.#.# #.#.# #...# #...# #...#",
  N: "#...# #...# ##..# #.#.# #..## #...# #...#",
  O: ".###. #...# #...# #...# #...# #...# .###.",
  P: "####. #...# #...# ####. #.... #.... #....",
  Q: ".###. #...# #...# #...# #.#.# #..#. .##.#",
  R: "####. #...# #...# ####. #.#.. #..#. #...#",
  S: ".#### #.... #.... .###. ....# ....# ####.",
  T: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
  U: "#...# #...# #...# #...# #...# #...# .###.",
  V: "#...# #...# #...# #...# #...# .#.#. ..#..",
  W: "#...# #...# #...# #.#.# #.#.# #.#.# .#.#.",
  X: "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
  Y: "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
  Z: "##### ....# ...#. ..#.. .#... #.... #####",
  "0": ".###. #...# #..## #.#.# ##..# #...# .###.",
  "1": "..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.",
  "2": ".###. #...# ....# ...#. ..#.. .#... #####",
  "3": "##### ...#. ..#.. ...#. ....# #...# .###.",
  "4": "...#. ..##. .#.#. #..#. ##### ...#. ...#.",
  "5": "##### #.... ####. ....# ....# #...# .###.",
  "6": "..##. .#... #.... ####. #...# #...# .###.",
  "7": "##### ....# ...#. ..#.. .#... .#... .#...",
  "8": ".###. #...# #...# .###. #...# #...# .###.",
  "9": ".###. #...# #...# .#### ....# ...#. .##..",
  " ": "..... ..... ..... ..... ..... ..... .....",
  ".": "..... ..... ..... ..... ..... .##.. .##..",
  ",": "..... ..... ..... ..... .##.. ..#.. .#...",
  ":": "..... .##.. .##.. ..... .##.. .##.. .....",
  "-": "..... ..... ..... ##### ..... ..... .....",
  "+": "..... ..#.. ..#.. ##### ..#.. ..#.. .....",
  "!": "..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..",
  "?": ".###. #...# ....# ...#. ..#.. ..... ..#..",
  "/": "....# ....# ...#. ..#.. .#... #.... #....",
  "%": "##... ##..# ...#. ..#.. .#... #..## ...##",
  "'": "..#.. ..#.. .#... ..... ..... ..... .....",
  ">": ".#... ..#.. ...#. ....# ...#. ..#.. .#...",
  "<": "...#. ..#.. .#... #.... .#... ..#.. ...#.",
  $: "..#.. .#### #.#.. .###. ..#.# ####. ..#..",
};
const ROWS = 7;
const GLYPH = 5;

/** Column-major lit map for a string: cols[x][y]. One blank column between glyphs. */
function rasterize(text: string): boolean[][] {
  const cols: boolean[][] = [];
  const chars = [...text.toUpperCase()];
  chars.forEach((ch, i) => {
    const rows = (FONT[ch] ?? FONT["?"]!).split(" ");
    for (let x = 0; x < GLYPH; x++) cols.push(rows.map((row) => row[x] === "#"));
    if (i < chars.length - 1) cols.push(Array<boolean>(ROWS).fill(false));
  });
  return cols;
}

/**
 * LED dot-matrix display type for status boards, departure screens and live counters. The value is
 * real text for assistive tech; the dots are an aria-hidden SVG that scans in column by column
 * whenever the value changes.
 */
export const DotMatrixText = React.forwardRef<HTMLElement, DotMatrixTextProps>(function DotMatrixText(
  {
    as = "span",
    trigger = "inView",
    once = true,
    delay = 0,
    dotSize = 6,
    gap = 2,
    unlit = 0.12,
    glow = true,
    scan = 12,
    children,
    className,
    ...props
  },
  ref,
) {
  const localRef = React.useRef<HTMLElement>(null);
  const mergedRef = React.useMemo(() => mergeRefs(localRef, ref), [ref]);
  const active = useInViewTrigger(localRef, { trigger, once });
  const reduced = usePrefersReducedMotion();
  const on = active || reduced;
  const text = String(children);
  const cols = React.useMemo(() => rasterize(text), [text]);
  const d = Math.max(1, Number.isFinite(dotSize) ? dotSize : 6);
  const g = Math.max(0, Number.isFinite(gap) ? gap : 2);
  const pitch = d + g;
  const width = Math.max(pitch, cols.length * pitch - g);
  const height = ROWS * pitch - g;
  const rad = d / 2;
  const Tag = as;
  return React.createElement(
    Tag,
    {
      ref: mergedRef,
      "data-state": on ? "lit" : "dark",
      ...props,
      className: cn(blockReset, "inline-block max-w-full align-middle leading-none", className),
    },
    <span className="sr-only">{text}</span>,
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="block h-auto max-w-full overflow-visible"
      style={glow ? { filter: `drop-shadow(0 0 ${Math.max(1, d / 2.5)}px currentColor)` } : undefined}
    >
      {cols.map((col, x) =>
        col.map((lit, y) => (
          <circle
            key={`${x}-${y}`}
            cx={x * pitch + rad}
            cy={y * pitch + rad}
            r={rad}
            fill="currentColor"
            opacity={lit && on ? 1 : Math.min(1, Math.max(0, unlit))}
            style={
              reduced
                ? undefined
                : { transition: "opacity 160ms ease-out", transitionDelay: `${delay * 1000 + x * Math.max(0, scan)}ms` }
            }
          />
        )),
      )}
    </svg>,
  );
});
