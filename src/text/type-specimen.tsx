"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { useCopyToClipboard } from "../hooks/use-copy-to-clipboard";
import { cn } from "../lib/cn";
import { CheckIcon, CopyIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface TypeSpecimenProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** CSS font-family value the specimen shows. Default "inherit". */
  family?: string;
  /** Display name of the typeface. Default "Sans". */
  name?: string;
  /** Short note under the name, for example the foundry or the licence. */
  note?: React.ReactNode;
  /** Editable sample sentence. Default a pangram. */
  sample?: string;
  /** Weights offered as quick picks (100..900). Default [300, 400, 600, 800]. */
  weights?: readonly number[];
  /** Starting weight. Default 400. */
  defaultWeight?: number;
  /** Add a continuous weight slider (for variable fonts). Default false. */
  variable?: boolean;
  /** Characters in the glyph grid. Default A-Z, a-z, 0-9 and a few marks. */
  glyphs?: string;
  /** Glyph grid columns (4..16). Default 10. */
  columns?: number;
}
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&?!@#%";
const SAMPLE = "Sphinx of black quartz, judge my vow.";
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(Number.isFinite(v) ? v : min, min), max);
/** "U+0041" style code point for the first character of `ch`. */
export function codePoint(ch: string): string {
  const cp = ch.codePointAt(0) ?? 0;
  return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`;
}
/** Next glyph index for a grid key press, or null when the key does not move. */
export function glyphStep(key: string, index: number, count: number, columns: number): number | null {
  const last = count - 1;
  switch (key) {
    case "ArrowRight":
      return Math.min(last, index + 1);
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return index + columns <= last ? index + columns : index;
    case "ArrowUp":
      return index - columns >= 0 ? index - columns : index;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}
/**
 * Type specimen card: a big glyph you can inspect, an editable sample at any weight, quick weight
 * picks (plus a slider for variable fonts), a keyboard-walkable glyph grid with code points and a
 * button that copies the CSS font-family line.
 */
export const TypeSpecimen = React.forwardRef<HTMLElement, TypeSpecimenProps>(function TypeSpecimen(
  {
    family = "inherit",
    name = "Sans",
    note,
    sample = SAMPLE,
    weights = [300, 400, 600, 800],
    defaultWeight = 400,
    variable = false,
    glyphs = GLYPHS,
    columns = 10,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const chars = React.useMemo(() => Array.from(glyphs || GLYPHS), [glyphs]);
  const cols = Math.round(clamp(columns, 4, 16));
  const [weight, setWeight] = React.useState(() => clamp(defaultWeight, 100, 900));
  const [glyph, setGlyph] = React.useState(0);
  const [text, setText] = React.useState(sample);
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const { copy, copied } = useCopyToClipboard();
  const current = chars[Math.min(glyph, chars.length - 1)] ?? "A";
  const css = `font-family: ${family};`;
  const onGridKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = glyphStep(e.key, glyph, chars.length, cols);
    if (next === null) return;
    e.preventDefault();
    setGlyph(next);
    buttons.current[next]?.focus();
  };
  const chip = cn(
    focusRing,
    "inline-flex h-8 min-w-11 cursor-pointer items-center justify-center rounded-pui-md border border-pui-border px-2 text-xs font-medium tabular-nums text-pui-foreground transition-colors hover:bg-pui-muted aria-pressed:border-pui-primary aria-pressed:bg-pui-primary aria-pressed:text-pui-primary-foreground",
  );
  return (
    <article
      ref={ref}
      aria-labelledby={`${id}-name`}
      {...props}
      className={cn(blockReset, "flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-foreground shadow-sm", className)}
    >
      <header className={cn(blockReset, "flex flex-wrap items-start justify-between gap-3")}>
        <div className={cn(blockReset, "min-w-0")}>
          <h3 id={`${id}-name`} className={cn(blockReset, "text-lg font-semibold tracking-tight")} style={{ fontFamily: family }}>
            {name}
          </h3>
          {note ? <p className={cn(blockReset, "text-xs text-pui-muted-foreground")}>{note}</p> : null}
        </div>
        <button type="button" onClick={() => void copy(css)} className={cn(controlReset, chip, "gap-1.5 px-3")} aria-label={`Copy CSS: ${css}`}>
          {copied ? <CheckIcon aria-hidden="true" className="size-3.5" /> : <CopyIcon aria-hidden="true" className="size-3.5" />}
          <span aria-hidden="true" className={blockReset}>{copied ? "Copied" : "Copy CSS"}</span>
        </button>
        <span role="status" className={cn(blockReset, "sr-only")}>
          {copied ? "Copied font-family to the clipboard" : ""}
        </span>
      </header>
      <div className={cn(blockReset, "grid gap-4 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]")}>
        <div
          className={cn(blockReset, "relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-pui-lg bg-pui-muted")}
          style={{ backgroundImage: "linear-gradient(to bottom, transparent 64%, color-mix(in oklab, var(--pui-primary) 35%, transparent) 64%, transparent calc(64% + 1px))" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current}
              aria-hidden="true"
              className={cn(blockReset, "block text-[5.5rem] leading-none")}
              style={{ fontFamily: family, fontWeight: weight }}
              initial={reduced ? false : { opacity: 0, scale: 0.6, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 1.3, transition: { duration: 0.12 } }}
              transition={reduced ? { duration: 0 } : springs.bouncy}
            >
              {current}
            </motion.span>
          </AnimatePresence>
          <span className={cn(blockReset, "absolute bottom-2 left-2 font-mono text-[11px] text-pui-muted-foreground")} aria-live="polite">
            {current} {codePoint(current)}
          </span>
          <span className={cn(blockReset, "absolute bottom-2 right-2 font-mono text-[11px] tabular-nums text-pui-muted-foreground")}>{weight}</span>
        </div>
        <div className={cn(blockReset, "flex min-w-0 flex-col gap-3")}>
          <label htmlFor={`${id}-sample`} className={cn(blockReset, "text-xs font-medium text-pui-muted-foreground")}>
            Sample text (editable)
          </label>
          <textarea
            id={`${id}-sample`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            spellCheck={false}
            className={cn(controlReset, focusRing, "w-full resize-none rounded-pui-md bg-transparent text-2xl leading-tight text-pui-foreground transition-[font-weight] duration-200")}
            style={{ fontFamily: family, fontWeight: weight }}
          />
          <div role="group" aria-label="Weight" className={cn(blockReset, "flex flex-wrap gap-1.5")}>
            {weights.map((w) => (
              <button key={w} type="button" aria-pressed={weight === w} onClick={() => setWeight(clamp(w, 100, 900))} className={cn(controlReset, chip)} style={{ fontWeight: w }}>
                {w}
              </button>
            ))}
          </div>
          {variable ? (
            <input
              type="range"
              min={100}
              max={900}
              step={1}
              value={weight}
              aria-label="Weight"
              aria-valuetext={`Weight ${weight}`}
              onChange={(e) => setWeight(Number(e.target.value))}
              className={cn(controlReset, focusRing, "w-full cursor-pointer appearance-auto accent-pui-primary")}
            />
          ) : null}
        </div>
      </div>
      <div
        role="toolbar"
        aria-label="Glyphs. Arrow keys move, the selected glyph shows large."
        onKeyDown={onGridKey}
        className={cn(blockReset, "grid gap-1")}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {chars.map((ch, i) => (
          <button
            key={`${ch}-${i}`}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            tabIndex={i === glyph ? 0 : -1}
            aria-pressed={i === glyph}
            aria-label={`${ch} ${codePoint(ch)}`}
            onClick={() => setGlyph(i)}
            className={cn(
              controlReset,
              focusRing,
              "flex aspect-square cursor-pointer items-center justify-center rounded-pui-sm text-base text-pui-foreground transition-colors hover:bg-pui-muted aria-pressed:bg-pui-foreground aria-pressed:text-pui-background",
            )}
            style={{ fontFamily: family, fontWeight: weight }}
          >
            {ch}
          </button>
        ))}
      </div>
    </article>
  );
});
