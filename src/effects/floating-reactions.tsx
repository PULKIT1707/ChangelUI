"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface FloatingReaction {
  id: string;
  /** What floats up, usually an emoji. */
  emoji: string;
  /** Accessible name, for example "Applause". */
  label: string;
}
export interface FloatingReactionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The reaction buttons, in order. */
  reactions: readonly FloatingReaction[];
  /** Starting counts by reaction id. */
  defaultCounts?: Readonly<Record<string, number>>;
  /** Fires when the viewer reacts. */
  onReact?: (id: string) => void;
  /** Someone else reacted: set a new `key` each time to float their reaction too (it does not change counts). */
  incoming?: { id: string; key: string | number } | null;
  /** Height in px of the area the reactions float through. Default 220. */
  height?: number;
  /** Most reactions floating at once; older ones are dropped. Default 24. */
  max?: number;
  /** Show the count on each button. Default true. */
  showCounts?: boolean;
  /** Accessible name of the button group. Default "Reactions". */
  label?: string;
}
interface Bubble {
  key: number;
  emoji: string;
  x: number;
  drift: number;
  size: number;
  mine: boolean;
}
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
/** A small deterministic wobble so two bubbles never follow the same path. */
const wobble = (k: number) => {
  const s = Math.sin(k * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
/**
 * Live-stream style reactions: a row of reaction buttons whose taps float the emoji up through
 * the space above with a wobble and fade. Fast repeated taps show a combo count. Reactions from
 * others can be streamed in through `incoming`. Each tap is announced politely.
 */
export const FloatingReactions = React.forwardRef<HTMLDivElement, FloatingReactionsProps>(function FloatingReactions(
  { reactions, defaultCounts, onReact, incoming, height = 220, max = 24, showCounts = true, label = "Reactions", className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [counts, setCounts] = React.useState<Record<string, number>>(() => ({ ...defaultCounts }));
  const [bubbles, setBubbles] = React.useState<Bubble[]>([]);
  const [combo, setCombo] = React.useState<{ id: string; n: number } | null>(null);
  const [said, setSaid] = React.useState("");
  const seq = React.useRef(0);
  const comboTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const limit = Math.max(1, Math.round(max));
  const spawn = React.useCallback(
    (emoji: string, mine: boolean) => {
      if (reduced) return;
      const k = ++seq.current;
      const w = wobble(k);
      setBubbles((prev) => [...prev.slice(-(limit - 1)), { key: k, emoji, x: mine ? 20 + w * 25 : 55 + w * 35, drift: (w - 0.5) * 40, size: 22 + w * 14, mine }]);
    },
    [reduced, limit],
  );
  React.useEffect(() => () => clearTimeout(comboTimer.current), []);
  const lastIncoming = React.useRef<string | number | undefined>(undefined);
  React.useEffect(() => {
    if (!incoming || incoming.key === lastIncoming.current) return;
    lastIncoming.current = incoming.key;
    const r = reactions.find((x) => x.id === incoming.id);
    if (r) spawn(r.emoji, false);
  }, [incoming, reactions, spawn]);
  const react = (r: FloatingReaction) => {
    setCounts((c) => ({ ...c, [r.id]: (c[r.id] ?? 0) + 1 }));
    spawn(r.emoji, true);
    setCombo((c) => (c && c.id === r.id ? { id: r.id, n: c.n + 1 } : { id: r.id, n: 1 }));
    clearTimeout(comboTimer.current);
    comboTimer.current = setTimeout(() => setCombo(null), 900);
    setSaid(`You reacted: ${r.label}`);
    onReact?.(r.id);
  };
  const h = Math.max(60, Number.isFinite(height) ? height : 220);
  return (
    <div ref={ref} {...props} className={cn(blockReset, "relative inline-flex flex-col items-stretch", className)}>
      <div aria-hidden="true" className={cn(blockReset, "pointer-events-none relative overflow-hidden")} style={{ height: h }}>
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.span
              key={b.key}
              className={cn(blockReset, "absolute bottom-0 block select-none leading-none")}
              style={{ left: `${b.x}%`, fontSize: b.size, filter: b.mine ? undefined : "saturate(0.85)" }}
              initial={{ y: 10, x: 0, opacity: 0, scale: 0.4 }}
              animate={{ y: -h + b.size, x: [0, b.drift, -b.drift / 2, b.drift / 3], opacity: [0, 1, 1, 0], scale: [0.4, 1.15, 1, 0.9] }}
              transition={{ duration: 2.2 + (b.key % 3) * 0.3, ease: "easeOut" }}
              onAnimationComplete={() => setBubbles((prev) => prev.filter((x) => x.key !== b.key))}
            >
              {b.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div role="group" aria-label={label} className={cn(blockReset, "flex flex-wrap items-center gap-1 rounded-pui-full border border-pui-border bg-pui-surface p-1 shadow-sm")}>
        {reactions.map((r) => {
          const n = counts[r.id] ?? 0;
          const hot = combo?.id === r.id && combo.n > 1;
          return (
            <motion.button
              key={r.id}
              type="button"
              aria-label={showCounts ? `${r.label}, ${n}` : r.label}
              onClick={() => react(r)}
              whileTap={reduced ? undefined : { scale: 0.86 }}
              transition={springs.press}
              className={cn(
                controlReset,
                focusRing,
                "relative inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-pui-full px-2.5 text-pui-foreground transition-colors hover:bg-pui-muted",
              )}
            >
              <span aria-hidden="true" className={cn(blockReset, "text-xl leading-none")}>
                {r.emoji}
              </span>
              {showCounts ? (
                <span aria-hidden="true" className={cn(blockReset, "min-w-[2ch] text-left text-xs font-semibold tabular-nums text-pui-muted-foreground")}>
                  {compact.format(n)}
                </span>
              ) : null}
              <AnimatePresence>
                {hot ? (
                  <motion.span
                    key={combo.n}
                    aria-hidden="true"
                    className={cn(blockReset, "absolute -top-3 right-0 rounded-pui-full bg-pui-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-pui-primary-foreground tabular-nums")}
                    initial={reduced ? false : { scale: 0.5, opacity: 0, y: 4 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={reduced ? { duration: 0 } : springs.bouncy}
                  >
                    ×{combo.n}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {said}
      </span>
    </div>
  );
});
