"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { mulberry32 } from "../lib/random";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Size, Tone } from "../lib/types";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface EqualizerBarsProps extends Omit<MotionSafeHTMLProps<HTMLElement>, "children" | "onChange"> {
  /** Bars bounce while true. Default true. */
  playing?: boolean;
  /** Called with the next value when clicked. Passing it renders a toggle button (aria-pressed). */
  onPlayingChange?: (playing: boolean) => void;
  /** Number of bars, 3 to 7. Default 4. */
  bars?: number;
  /** Default "md". */
  size?: Size;
  /** Bar color. Default "primary". */
  tone?: Tone;
  /** Accessible name, e.g. "Now playing" or the track title. Default "Now playing". */
  label?: string;
  /** Seconds for one bounce cycle (each bar varies around it). Default 0.9. */
  speed?: number;
}

const HEIGHT: Record<Size, number> = { sm: 12, md: 18, lg: 28 };
const BAR_W: Record<Size, string> = { sm: "w-[3px]", md: "w-1", lg: "w-1.5" };
const GAP: Record<Size, string> = { sm: "gap-[2px]", md: "gap-[3px]", lg: "gap-1" };
const BOX: Record<Size, string> = { sm: "size-7", md: "size-9", lg: "size-12" };
// Resting heights when paused or under reduced motion: a static "equalizer" silhouette.
const REST = [0.45, 0.85, 0.6, 1, 0.5, 0.75, 0.4];

/**
 * A tiny "something is playing" signal: equalizer bars that bounce while audio, a stream or a call
 * is live and settle to a short, still silhouette when paused. With `onPlayingChange` it becomes a
 * play/pause toggle with aria-pressed. Bars are seeded, so server and client agree; under reduced
 * motion they keep a still silhouette and the state is carried by the label and aria-pressed.
 */
export const EqualizerBars = React.forwardRef<HTMLElement, EqualizerBarsProps>(function EqualizerBars(
  { playing = true, onPlayingChange, bars = 4, size = "md", tone = "primary", label = "Now playing", speed = 0.9, className, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const count = Math.min(7, Math.max(3, Math.round(bars)));
  const height = HEIGHT[size];
  const animate = playing && !reduced;
  const rhythm = React.useMemo(() => {
    const rand = mulberry32(count * 7919);
    return Array.from({ length: count }, (_, i) => ({
      peaks: [0.3 + rand() * 0.2, 0.8 + rand() * 0.2, 0.35 + rand() * 0.3, 0.6 + rand() * 0.4, 0.3 + rand() * 0.2],
      duration: speed * (0.75 + rand() * 0.5),
      delay: i * 0.08,
    }));
  }, [count, speed]);
  const state = reduced ? "static" : playing ? "playing" : "paused";
  const barsNode = (
    <span aria-hidden="true" className={cn("flex items-end", GAP[size])} style={{ height }}>
      {rhythm.map((r, i) => (
        <motion.span
          key={i}
          className={cn("block h-full origin-bottom rounded-pui-full bg-(--pui-tone)", BAR_W[size])}
          initial={false}
          animate={animate ? { scaleY: r.peaks } : { scaleY: playing ? (REST[i] ?? 0.6) : 0.22 + (REST[i] ?? 0.5) * 0.12 }}
          transition={
            animate
              ? { duration: r.duration, delay: r.delay, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }
              : reduced
                ? { duration: 0 }
                : springs.smooth
          }
        />
      ))}
    </span>
  );
  if (onPlayingChange) {
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        aria-pressed={playing}
        aria-label={label}
        title={playing ? `Pause: ${label}` : `Play: ${label}`}
        data-state={state}
        {...props}
        onClick={(e) => {
          props.onClick?.(e);
          if (!e.defaultPrevented) onPlayingChange(!playing);
        }}
        className={cn(
          controlReset,
          focusRing,
          toneClasses[tone],
          BOX[size],
          "inline-flex cursor-pointer items-center justify-center rounded-pui-full bg-(--pui-tone)/12 transition-colors hover:bg-(--pui-tone)/20",
          className,
        )}
      >
        {barsNode}
      </button>
    );
  }
  return (
    <span
      ref={ref}
      role="img"
      aria-label={playing ? label : `${label} (paused)`}
      data-state={state}
      {...props}
      className={cn(blockReset, toneClasses[tone], "inline-flex items-center align-middle", className)}
    >
      {barsNode}
    </span>
  );
});
