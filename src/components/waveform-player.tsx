"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { PauseIcon, PlayIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { mulberry32 } from "../lib/random";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useIsomorphicLayoutEffect } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export interface WaveformPlayerProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "title" | "onPlay" | "onPause" | "onEnded"> {
  /** Audio URL (file, blob: or data: URL). Played by a native audio element. */
  src?: string;
  /** Loudness per slice, any scale (normalized to the loudest). Resampled to `bars`. Default: a calm placeholder shape. */
  peaks?: readonly number[];
  /** Seconds, shown before the file's metadata loads (and on the server). */
  duration?: number;
  /** Number of bars. Default 48. */
  bars?: number;
  /** Line above the waveform, e.g. a sender or episode name. */
  title?: React.ReactNode;
  /** Playback speeds the speed button cycles through. Default [1, 1.5, 2]. */
  speeds?: readonly number[];
  /** Seconds the arrow keys seek. Default 5. */
  step?: number;
  /** "md" for cards, "sm" for chat bubbles. Default "md". */
  size?: "sm" | "md";
  /** Accessible name of the seek slider. Default "Seek". */
  label?: string;
  /** Default "metadata". */
  preload?: "none" | "metadata" | "auto";
  /** WebVTT captions for the clip, added as a captions track. */
  captions?: string;
  /** Language of `captions`. Default "en". */
  captionsLang?: string;
  /** Bars grow in when scrolled into view. Default true. */
  animate?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  /** Default "primary". */
  tone?: Tone;
}
/**
 * Max-abs peaks of raw samples (e.g. AudioBuffer.getChannelData(0)) in `bars` slices, 0..1.
 * Compute once on upload or on the server and pass the result as `peaks`.
 */
export function peaksFromSamples(samples: ArrayLike<number>, bars = 48): number[] {
  const out: number[] = [];
  const size = samples.length / Math.max(1, bars);
  let loudest = 0;
  for (let b = 0; b < bars; b++) {
    let peak = 0;
    const end = Math.min(samples.length, Math.floor((b + 1) * size));
    for (let i = Math.floor(b * size); i < end; i++) peak = Math.max(peak, Math.abs(samples[i] ?? 0));
    out.push(peak);
    loudest = Math.max(loudest, peak);
  }
  return out.map((p) => (loudest === 0 ? 0 : p / loudest));
}
function resample(peaks: readonly number[], bars: number): number[] {
  if (peaks.length === 0) return Array.from({ length: bars }, () => 0);
  const out = Array.from({ length: bars }, (_, b) => {
    const from = Math.floor((b * peaks.length) / bars);
    const to = Math.max(from + 1, Math.floor(((b + 1) * peaks.length) / bars));
    let m = 0;
    for (let i = from; i < to; i++) m = Math.max(m, Math.abs(peaks[i] ?? 0));
    return m;
  });
  const loudest = Math.max(...out);
  return out.map((p) => (loudest === 0 ? 0 : p / loudest));
}
function placeholder(seed: string, bars: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const rand = mulberry32(h >>> 0);
  let level = 0.4;
  return Array.from({ length: bars }, (_, i) => {
    level = Math.min(1, Math.max(0.15, level + (rand() - 0.5) * 0.45));
    const swell = 0.65 + 0.35 * Math.sin((i / bars) * Math.PI);
    return level * swell;
  });
}
const clock = (s: number) => {
  const t = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
const spoken = (s: number) => {
  const t = Math.max(0, Math.round(s));
  const m = Math.floor(t / 60);
  const sec = t % 60;
  return m > 0 ? `${m} minute${m === 1 ? "" : "s"} ${sec} second${sec === 1 ? "" : "s"}` : `${sec} second${sec === 1 ? "" : "s"}`;
};
const formatRate = (r: number) => `${String(Math.round(r * 100) / 100)}×`;
/**
 * Audio player for voice notes and clips. The waveform is the seek bar: the played part fills
 * with the tone as it plays, hovering previews the time under the pointer, clicking or dragging
 * seeks, and the keyboard steps through it as a slider. Play morphs into pause and a speed pill
 * cycles playback rates. It drives a native audio element, so formats and controls stay native.
 */
export const WaveformPlayer = React.forwardRef<HTMLDivElement, WaveformPlayerProps>(function WaveformPlayer(
  {
    src,
    peaks,
    duration: durationProp,
    bars = 48,
    title,
    speeds = [1, 1.5, 2],
    step = 5,
    size = "md",
    label = "Seek",
    preload = "metadata",
    captions,
    captionsLang = "en",
    animate = true,
    onPlay,
    onPause,
    onEnded,
    tone = "primary",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const fillRef = React.useRef<HTMLDivElement>(null);
  const preciseRef = React.useRef(0);
  const draggingRef = React.useRef(false);
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [loaded, setLoaded] = React.useState<number | null>(null);
  const [rate, setRate] = React.useState(speeds[0] ?? 1);
  const [hover, setHover] = React.useState<number | null>(null);
  const duration = loaded ?? durationProp ?? 0;
  const levels = React.useMemo(() => (peaks && peaks.length > 0 ? resample(peaks, bars) : placeholder(src ?? "pui", bars)), [peaks, bars, src]);
  const paint = React.useCallback(() => {
    const ratio = duration > 0 ? Math.min(1, preciseRef.current / duration) : 0;
    if (fillRef.current) fillRef.current.style.clipPath = `inset(0 ${(1 - ratio) * 100}% 0 0)`;
  }, [duration]);
  useIsomorphicLayoutEffect(paint);
  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        preciseRef.current = audio.currentTime;
        paint();
        setTime(Math.floor(audio.currentTime));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, paint]);
  React.useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate]);
  const seek = (seconds: number) => {
    const t = Math.min(duration, Math.max(0, seconds));
    preciseRef.current = t;
    setTime(Math.floor(t));
    const audio = audioRef.current;
    if (audio && Number.isFinite(t)) {
      try {
        audio.currentTime = t;
      } catch {
        // Not seekable yet (no metadata); the visual position still moves.
      }
    }
    paint();
  };
  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    // Older engines return undefined from play(); Promise.resolve covers both.
    if (audio.paused) Promise.resolve(audio.play()).catch(() => setPlaying(false));
    else audio.pause();
  };
  const ratioAt = (clientX: number) => {
    const box = trackRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - box.left) / box.width));
  };
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || duration <= 0) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    seek(ratioAt(event.clientX) * duration);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const r = ratioAt(event.clientX);
    if (event.pointerType !== "touch") setHover(r);
    if (draggingRef.current) seek(r * duration);
  };
  const endDrag = () => {
    draggingRef.current = false;
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const now = preciseRef.current;
    const big = Math.max(step, duration * 0.1);
    const keys: Record<string, number> = {
      ArrowRight: now + step,
      ArrowUp: now + step,
      ArrowLeft: now - step,
      ArrowDown: now - step,
      PageUp: now + big,
      PageDown: now - big,
      Home: 0,
      End: duration,
    };
    if (event.key === " " || event.key === "k" || event.key === "K") {
      event.preventDefault();
      toggle();
      return;
    }
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    seek(target);
  };
  const cycleRate = () => {
    const i = speeds.indexOf(rate);
    setRate(speeds[(i + 1) % speeds.length] ?? 1);
  };
  const sm = size === "sm";
  const grow = animate && !reduced;
  const barRow = (variant: "base" | "fill" | "ghost") => (
    <div
      aria-hidden="true"
      className={cn(
        blockReset,
        "absolute inset-0 flex items-center justify-between gap-[clamp(1px,0.6%,3px)] overflow-hidden",
        variant === "base" ? "text-pui-muted-foreground/35" : variant === "fill" ? "text-(--pui-tone)" : "text-(--pui-tone)/35",
      )}
      ref={variant === "fill" ? fillRef : undefined}
      style={
        variant === "fill" ? { clipPath: "inset(0 100% 0 0)" } : variant === "ghost" ? { clipPath: `inset(0 ${(1 - (hover ?? 0)) * 100}% 0 0)`, opacity: hover === null ? 0 : 1 } : undefined
      }
    >
      {levels.map((level, i) => {
        const h = `${Math.round(Math.max(0.12, level) * 100)}%`;
        return grow && variant === "base" ? (
          <motion.span
            key={i}
            className={cn(blockReset, "block min-w-px flex-1 rounded-full bg-current")}
            style={{ height: h, originY: 0.5 }}
            initial={{ scaleY: 0.25 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: durations.slow, ease: easings.out, delay: Math.min(0.5, i * 0.012) }}
          />
        ) : (
          <span key={i} className={cn(blockReset, "block min-w-px flex-1 rounded-full bg-current")} style={{ height: h }} />
        );
      })}
    </div>
  );
  const valueText = `${spoken(time)} of ${spoken(duration)}`;
  return (
    <div
      ref={ref}
      data-tone={tone}
      data-size={size}
      data-playing={playing ? "" : undefined}
      {...props}
      className={cn(blockReset, "flex w-full min-w-0 items-center text-pui-foreground", sm ? "gap-2.5" : "gap-3.5", toneClasses[tone], className)}
    >
      <audio
        ref={audioRef}
        src={src}
        preload={preload}
        className={cn(blockReset, "hidden")}
        onPlay={() => {
          setPlaying(true);
          onPlay?.();
        }}
        onPause={() => {
          setPlaying(false);
          if (audioRef.current) preciseRef.current = audioRef.current.currentTime;
          paint();
          onPause?.();
        }}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setLoaded(d);
          e.currentTarget.playbackRate = rate;
        }}
        onTimeUpdate={(e) => {
          if (playing) return;
          preciseRef.current = e.currentTarget.currentTime;
          setTime(Math.floor(e.currentTarget.currentTime));
          paint();
        }}
      >
        <track kind="captions" src={captions} srcLang={captionsLang} label="Captions" className={blockReset} />
      </audio>
      <motion.button
        type="button"
        onClick={toggle}
        disabled={!src}
        aria-label={playing ? "Pause" : "Play"}
        whileTap={reduced ? undefined : { scale: 0.9 }}
        transition={springs.press}
        className={cn(
          controlReset,
          focusRing,
          "relative grid shrink-0 cursor-pointer place-items-center rounded-full bg-(--pui-tone) text-(--pui-tone-fg) shadow-[inset_0_1px_0_var(--pui-solid-highlight),var(--pui-shadow-sm)] transition-colors duration-(--pui-duration-fast) hover:bg-(--pui-tone)/90 disabled:cursor-not-allowed disabled:opacity-50",
          sm ? "size-9" : "size-11",
        )}
      >
        {playing && !reduced ? (
          <motion.span
            aria-hidden="true"
            className={cn(blockReset, "absolute inset-0 block rounded-full bg-(--pui-tone)")}
            initial={{ opacity: 0.45, scale: 1 }}
            animate={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 1.6, ease: easings.out, repeat: Infinity }}
          />
        ) : null}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={playing ? "pause" : "play"}
            className={cn(blockReset, "relative grid place-items-center")}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5, rotate: 45 }}
            transition={reduced ? { duration: 0 } : springs.snappy}
          >
            {playing ? (
              <PauseIcon fill="currentColor" strokeWidth={0} className={cn(sm ? "size-3.5" : "size-4")} />
            ) : (
              <PlayIcon fill="currentColor" strokeWidth={1} className={cn("translate-x-[1px]", sm ? "size-3.5" : "size-4")} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <div className={cn(blockReset, "flex min-w-0 flex-1 flex-col", sm ? "gap-1" : "gap-1.5")}>
        {title ? <div className={cn(blockReset, "truncate text-sm font-medium")}>{title}</div> : null}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.min(Math.round(duration), time)}
          aria-valuetext={valueText}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKeyDown}
          className={cn(blockReset, focusRing, "group/wave relative w-full cursor-pointer touch-none rounded-pui-sm select-none", sm ? "h-7" : "h-10")}
        >
          {barRow("base")}
          {barRow("ghost")}
          {barRow("fill")}
          {hover !== null && duration > 0 ? (
            <span
              aria-hidden="true"
              className={cn(
                blockReset,
                "pointer-events-none absolute -top-7 block -translate-x-1/2 rounded-pui-sm bg-pui-foreground px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-pui-background tabular-nums shadow-pui-sm",
              )}
              style={{ left: `clamp(1.25rem, ${hover * 100}%, calc(100% - 1.25rem))` }}
            >
              {clock(hover * duration)}
            </span>
          ) : null}
        </div>
      </div>
      <div className={cn(blockReset, "flex shrink-0 items-center", sm ? "gap-1.5" : "gap-2")}>
        <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")} data-pui-wave-time="">
          {playing || time > 0 ? clock(time) : clock(duration)}
          {!sm ? <span className={cn(blockReset, "opacity-60")}>{playing || time > 0 ? ` / ${clock(duration)}` : ""}</span> : null}
        </span>
        {speeds.length > 1 ? (
          <button
            type="button"
            onClick={cycleRate}
            aria-label={`Playback speed ${formatRate(rate)}`}
            className={cn(
              controlReset,
              focusRing,
              "inline-flex h-6 min-w-10 cursor-pointer items-center justify-center rounded-pui-full bg-pui-muted px-2 text-[11px] font-semibold tabular-nums transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted/70",
              rate !== 1 && "bg-(--pui-tone)/14 text-(--pui-tone-text)",
            )}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={rate}
                className={cn(blockReset, "block")}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={reduced ? { duration: 0 } : springs.snappy}
              >
                {formatRate(rate)}
              </motion.span>
            </AnimatePresence>
          </button>
        ) : null}
      </div>
    </div>
  );
});
