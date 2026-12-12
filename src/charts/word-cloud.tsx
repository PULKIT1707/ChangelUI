"use client";

// Word cloud: terms sized by how often they come up (survey answers, reviews, search queries,
// tags). Layout is a seeded Archimedean spiral over estimated text boxes, so the server and the
// client place every word identically without measuring the DOM. Words pop in by rank; hovering or
// focusing one spotlights it with its count and share, and clicking it calls onSelect (filter a
// feedback list by theme). Words that cannot fit are listed in the data table, never overlapped.
import { motion, type Transition } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { djb2 } from "../lib/ids";
import { mulberry32 } from "../lib/random";
import { blockReset } from "../lib/styles";
import { categoricalColor, mix, withOpacity } from "./core/color";
import { formatNumber, getNumberFormat, type NumberFormat } from "./core/format";
import { ChartFigure, ChartTable, useChartUid } from "./core/frame";
import { useChartAnimation, type ChartAnimation } from "./core/use-chart-motion";

const instant: Transition = { duration: 0 };
const pop: Transition = { type: "spring", stiffness: 380, damping: 22 };

export interface WordCloudDatum {
  text: string;
  value: number;
  /** Stable identity when texts repeat or change. */
  key?: string;
  /** Group (a theme or a sentiment); words in one group share a color. */
  group?: string;
  /** Any CSS color or token. Default: by group, else the palette in rank order. */
  color?: string;
}

export interface WordCloudWord {
  index: number;
  x: number;
  y: number;
  size: number;
  /** 0 or -90 degrees. */
  rotate: number;
  w: number;
  h: number;
}

export interface WordCloudLayoutOptions {
  width: number;
  height: number;
  minFont: number;
  maxFont: number;
  rotate: "none" | "mixed";
  seed: string;
  /** Space kept around each word in px. */
  padding: number;
}

/** Rough advance width of a 600-weight sans glyph, in em. */
const EM = 0.6;

/** Places words largest first on a spiral; returns placed words and the indices that did not fit. */
export function wordCloudLayout(data: readonly WordCloudDatum[], o: WordCloudLayoutOptions): { words: WordCloudWord[]; dropped: number[] } {
  const rand = mulberry32(djb2(o.seed));
  const values = data.map((d) => (Number.isFinite(d.value) && d.value > 0 ? d.value : 0));
  const max = Math.max(0, ...values);
  const min = Math.min(max, ...values.filter((v) => v > 0));
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v || a.i - b.i);
  const placed: WordCloudWord[] = [];
  const dropped: number[] = [];
  const cx = o.width / 2;
  const cy = o.height / 2;
  const aspect = o.width / Math.max(1, o.height);
  const tMax = Math.max(o.width, o.height) / 1.6;
  for (const { v, i } of order) {
    const text = data[i]?.text ?? "";
    if (v <= 0 || !text) {
      dropped.push(i);
      continue;
    }
    const t = max > min ? Math.sqrt((v - min) / (max - min)) : 1;
    const size = Math.round((o.minFont + t * (o.maxFont - o.minFont)) * 10) / 10;
    const rotate = o.rotate === "mixed" && placed.length > 0 && rand() < 0.28 ? -90 : 0;
    const tw = Array.from(text).length * size * EM + o.padding * 2;
    const th = size * 1.08 + o.padding * 2;
    const w = rotate ? th : tw;
    const h = rotate ? tw : th;
    const start = rand() * Math.PI * 2;
    let spot: { x: number; y: number } | null = null;
    for (let s = 0; s < tMax && !spot; s += 0.12) {
      const x = cx + 1.6 * s * Math.cos(s + start) * Math.sqrt(aspect);
      const y = cy + 1.6 * s * Math.sin(s + start) / Math.sqrt(aspect);
      if (x - w / 2 < 0 || x + w / 2 > o.width || y - h / 2 < 0 || y + h / 2 > o.height) continue;
      const hit = placed.some((p) => Math.abs(p.x - x) * 2 < p.w + w && Math.abs(p.y - y) * 2 < p.h + h);
      if (!hit) spot = { x, y };
    }
    if (!spot) {
      dropped.push(i);
      continue;
    }
    const r = (n: number) => Math.round(n * 10) / 10;
    placed.push({ index: i, x: r(spot.x), y: r(spot.y), size, rotate, w: r(w), h: r(h) });
  }
  return { words: placed, dropped: dropped.sort((a, b) => a - b) };
}

export interface WordCloudProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title" | "onSelect"> {
  data: readonly WordCloudDatum[];
  /** Layout width in SVG units; the chart scales to its container. Default 640. */
  width?: number;
  /** Layout height in SVG units. Default 320. */
  height?: number;
  /** Smallest font size. Default 13. */
  minFont?: number;
  /** Largest font size. Default 54. */
  maxFont?: number;
  /** Turn some words vertical to pack tighter. Default "none". */
  rotate?: "none" | "mixed";
  /** Layout seed; the same seed gives the same cloud. Default "cloud". */
  seed?: string;
  /** Called when a word is clicked or activated with Enter or Space. */
  onSelect?: (datum: WordCloudDatum, index: number) => void;
  /** Controlled selected word (a key or text); it stays highlighted. */
  selected?: string | null;
  /** Plural noun for counts ("mentions"). Default "mentions". */
  unit?: string;
  format?: NumberFormat;
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** Accessible name when there is no string title. Default "Word cloud". */
  chartLabel?: string;
  animation?: ChartAnimation;
}

const keyOf = (d: WordCloudDatum) => d.key ?? d.text;

/** Terms sized by frequency, packed without overlaps, with spotlight, keyboard focus and click-to-filter. */
export const WordCloud = React.forwardRef<HTMLElement, WordCloudProps>(function WordCloud(
  {
    data,
    width = 640,
    height = 320,
    minFont = 13,
    maxFont = 54,
    rotate = "none",
    seed = "cloud",
    onSelect,
    selected,
    unit = "mentions",
    format,
    locale = "en-US",
    title,
    description,
    titleAs,
    chartLabel = "Word cloud",
    animation = "auto",
    className,
    ...rest
  },
  ref,
) {
  const uid = useChartUid();
  const anim = useChartAnimation(animation);
  const W = Math.max(120, width);
  const H = Math.max(80, height);
  const lo = Math.max(6, Math.min(minFont, maxFont));
  const hi = Math.max(lo, maxFont);
  const { words, dropped } = React.useMemo(
    () => wordCloudLayout(data, { width: W, height: H, minFont: lo, maxFont: hi, rotate, seed, padding: 3 }),
    [data, W, H, lo, hi, rotate, seed],
  );
  const [hover, setHover] = React.useState<number | null>(null);
  const [focusAt, setFocusAt] = React.useState(0);
  const refs = React.useRef<(SVGGElement | null)[]>([]);
  const groups = React.useMemo(() => [...new Set(data.map((d) => d.group).filter((g): g is string => !!g))], [data]);
  const colorOf = (d: WordCloudDatum, rank: number) => d.color ?? (d.group ? categoricalColor(groups.indexOf(d.group)) : categoricalColor(rank % 5));
  const fmt = (v: number) => formatNumber(v, format ?? { maximumFractionDigits: 0 }, locale);
  const pct = getNumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const total = data.reduce((a, d) => a + (Number.isFinite(d.value) && d.value > 0 ? d.value : 0), 0);
  const selIndex = selected == null ? -1 : data.findIndex((d) => keyOf(d) === selected);
  const spot = hover ?? (selIndex >= 0 ? selIndex : null);
  const shown = spot != null ? data[spot] : undefined;
  const summary = data.length
    ? `${chartLabel}: ${words
        .slice(0, 8)
        .map((w) => `${data[w.index]?.text} ${fmt(data[w.index]?.value ?? 0)}`)
        .join(", ")}${words.length > 8 ? ` and ${words.length - 8} more` : ""}.`
    : `${chartLabel}: no data.`;
  const go = (k: number) => {
    const n = words.length;
    if (!n) return;
    const next = ((k % n) + n) % n;
    setFocusAt(next);
    refs.current[next]?.focus();
  };
  const at = Math.min(focusAt, Math.max(0, words.length - 1));

  return (
    <ChartFigure
      ref={ref}
      uid={uid}
      title={title}
      description={description}
      titleAs={titleAs}
      label={typeof title === "string" ? title : chartLabel}
      summary={summary}
      data-words={words.length}
      data-dropped={dropped.length}
      {...rest}
      className={cn("w-full", className)}
    >
      <div aria-live="polite" className={cn(blockReset, "flex min-h-6 items-baseline gap-2 text-xs")}>
        {shown ? (
          <>
            <span className={cn(blockReset, "text-sm font-semibold text-pui-foreground")}>{shown.text}</span>
            <span className={cn(blockReset, "tabular-nums text-pui-muted-foreground")}>
              {fmt(shown.value)} {unit} · {total ? pct.format(shown.value / total) : "0%"}
              {shown.group ? ` · ${shown.group}` : ""}
            </span>
          </>
        ) : (
          <span className={cn(blockReset, "text-pui-muted-foreground")}>
            {words.length} terms{dropped.length ? `, ${dropped.length} smaller ones in the table` : ""}. Hover or tab to a word for its count.
          </span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="list"
        aria-label={typeof title === "string" ? title : chartLabel}
        onPointerLeave={() => setHover(null)}
        className={cn(blockReset, "block h-auto w-full overflow-visible")}
      >
        {words.map((w, rank) => {
          const d = data[w.index];
          if (!d) return null;
          const color = colorOf(d, rank);
          const on = spot === w.index;
          const dim = spot != null && !on;
          const isSel = selIndex === w.index;
          const delay = anim.entrance ? Math.min(0.8, rank * 0.025) : 0;
          return (
            <g
              key={keyOf(d)}
              ref={(el) => {
                refs.current[rank] = el;
              }}
              role="listitem"
              tabIndex={rank === at ? 0 : -1}
              aria-label={`${d.text}: ${fmt(d.value)} ${unit}`}
              aria-current={isSel || undefined}
              data-word={d.text}
              transform={`translate(${w.x} ${w.y}) rotate(${w.rotate})`}
              onPointerEnter={() => setHover(w.index)}
              onFocus={() => {
                setFocusAt(rank);
                setHover(w.index);
              }}
              onBlur={() => setHover(null)}
              onClick={() => onSelect?.(d, w.index)}
              onKeyDown={(e) => {
                const step: Record<string, number> = { ArrowRight: rank + 1, ArrowDown: rank + 1, ArrowLeft: rank - 1, ArrowUp: rank - 1, Home: 0, End: words.length - 1 };
                if (e.key in step) {
                  e.preventDefault();
                  go(step[e.key] ?? 0);
                } else if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect?.(d, w.index);
                }
              }}
              className={cn("group/word outline-none", onSelect ? "cursor-pointer" : "cursor-default")}
            >
              <rect
                x={-(w.rotate ? w.h : w.w) / 2 + 1}
                y={-(w.rotate ? w.w : w.h) / 2 + 1}
                width={Math.max(0, (w.rotate ? w.h : w.w) - 2)}
                height={Math.max(0, (w.rotate ? w.w : w.h) - 2)}
                rx={6}
                fill={withOpacity(color, 0.14)}
                stroke="var(--pui-ring)"
                strokeWidth={0}
                opacity={on || isSel ? 1 : 0}
                className="transition-opacity duration-150 group-focus-visible/word:[stroke-width:2]"
              />
              <motion.text
                textAnchor="middle"
                dominantBaseline="central"
                initial={anim.entrance ? { opacity: 0, scale: 0.4 } : false}
                animate={{ opacity: dim ? 0.28 : 1, scale: on && !anim.reducedMotion ? 1.06 : 1 }}
                transition={anim.reducedMotion ? instant : anim.entrance ? { ...pop, delay } : pop}
                style={{ fontSize: w.size, fontWeight: rank < 3 ? 700 : 600, fill: mix(color, "var(--pui-foreground)", 0.82), letterSpacing: "-0.01em" }}
              >
                {d.text}
              </motion.text>
            </g>
          );
        })}
      </svg>
      <ChartTable
        caption={typeof title === "string" ? title : chartLabel}
        columns={["Term", "Count", "Share", "Shown"]}
        rows={data.map((d, i) => [d.text, fmt(d.value), total ? pct.format(d.value / total) : "0%", dropped.includes(i) ? "No (did not fit)" : "Yes"])}
        visible={false}
      />
    </ChartFigure>
  );
});
