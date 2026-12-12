"use client";
import { motion, useAnimationFrame, useMotionValue } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { cn } from "../lib/cn";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface VinylPlayerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Track title. */
  title: string;
  /** Artist name. */
  artist?: string;
  /** Album art: an image URL or any element. Default a gradient in the label color. */
  cover?: string | React.ReactNode;
  /** Controlled playing state. */
  playing?: boolean;
  /** Starting state when uncontrolled. Default false. */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Track length in seconds; shows a seek bar and elapsed time. Leave it out to hide them. */
  duration?: number;
  /** Starting position in seconds. Default 0. */
  defaultTime?: number;
  /** Fires when the listener seeks. */
  onSeek?: (seconds: number) => void;
  /** Record speed. Default 33. */
  rpm?: 33 | 45 | 78;
  /** Color of the record label. Default the primary token. */
  labelColor?: string;
  /** Size of the cover in px. Default 168. */
  size?: number;
}

const time = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/**
 * Album card with a record that slides out from behind the cover and spins while it plays, with
 * a tonearm that swings onto the groove. A real play button, an optional seek bar with elapsed
 * time, and a spoken "Playing" status. The spin keeps its angle when paused.
 */
export const VinylPlayer = React.forwardRef<HTMLDivElement, VinylPlayerProps>(function VinylPlayer(
  {
    title,
    artist,
    cover,
    playing: playingProp,
    defaultPlaying = false,
    onPlayingChange,
    duration,
    defaultTime = 0,
    onSeek,
    rpm = 33,
    labelColor = "var(--pui-primary)",
    size = 168,
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useControllableState({ value: playingProp, defaultValue: defaultPlaying, onChange: onPlayingChange });
  const len = duration && Number.isFinite(duration) && duration > 0 ? duration : 0;
  const [pos, setPos] = React.useState(() => Math.min(Math.max(0, defaultTime), len || Infinity));
  const angle = useMotionValue(0);
  const acc = React.useRef(0);
  const posRef = React.useRef(pos);
  const s = Math.max(96, Number.isFinite(size) ? size : 168);
  const seekId = React.useId();

  useAnimationFrame((_, delta) => {
    if (!playing) return;
    const dt = Math.min(delta, 100) / 1000;
    if (!reduced) angle.set((angle.get() + dt * rpm * 6) % 360);
    if (len) {
      acc.current += dt;
      if (acc.current >= 0.25) {
        const next = Math.min(len, posRef.current + acc.current);
        acc.current = 0;
        posRef.current = next;
        setPos(next);
        if (next >= len) setPlaying(false);
      }
    }
  });

  const seek = (v: number) => {
    posRef.current = v;
    setPos(v);
  };
  const toggle = () => {
    if (!playing && len && pos >= len) seek(0);
    setPlaying(!playing);
  };
  const out = playing ? s * 0.42 : s * 0.08;
  const art =
    typeof cover === "string" ? (
      <img src={cover} alt="" draggable={false} className={cn(blockReset, "block size-full object-cover")} />
    ) : (
      (cover ?? <span className={cn(blockReset, "block size-full")} style={{ background: `linear-gradient(135deg, ${labelColor}, color-mix(in oklab, ${labelColor} 35%, var(--pui-foreground)))` }} />)
    );

  return (
    <div ref={ref} {...props} data-state={playing ? "playing" : "paused"} className={cn(blockReset, "inline-flex flex-col gap-3", className)} style={{ ...props.style, width: s + s * 0.5 }}>
      <div className={cn(blockReset, "relative")} style={{ height: s }}>
        <motion.div
          aria-hidden="true"
          className={cn(blockReset, "absolute top-[4%] rounded-pui-full")}
          style={{
            width: s * 0.92,
            height: s * 0.92,
            rotate: angle,
            background:
              "repeating-radial-gradient(circle, color-mix(in oklab, var(--pui-foreground) 92%, var(--pui-background)) 0 2px, var(--pui-foreground) 2px 4px)",
            boxShadow: "0 8px 20px -8px color-mix(in oklab, var(--pui-foreground) 60%, transparent)",
          }}
          initial={false}
          animate={{ left: out }}
          transition={reduced ? { duration: 0 } : springs.smooth}
        >
          <span className={cn(blockReset, "absolute inset-[33%] rounded-pui-full")} style={{ background: labelColor }}>
            <span className={cn(blockReset, "absolute left-[18%] top-[22%] h-[14%] w-[28%] rounded-pui-full bg-pui-background opacity-50")} />
            <span className={cn(blockReset, "absolute inset-[44%] rounded-pui-full bg-pui-background")} />
          </span>
          <span className={cn(blockReset, "absolute inset-0 rounded-pui-full bg-[conic-gradient(from_30deg,transparent_0_20%,color-mix(in_oklab,var(--pui-background)_18%,transparent)_25%,transparent_32%_70%,color-mix(in_oklab,var(--pui-background)_14%,transparent)_75%,transparent_82%)]")} />
        </motion.div>
        <motion.div
          aria-hidden="true"
          className={cn(blockReset, "absolute origin-top")}
          style={{ left: s * 1.32, top: -s * 0.02, width: 6, height: s * 0.62 }}
          initial={false}
          animate={{ rotate: playing ? 24 : 4, opacity: playing ? 1 : 0.7 }}
          transition={reduced ? { duration: 0 } : springs.gentle}
        >
          <span className={cn(blockReset, "absolute left-1/2 top-0 size-4 -translate-x-1/2 -translate-y-1/2 rounded-pui-full border-2 border-pui-border bg-pui-muted")} />
          <span className={cn(blockReset, "absolute inset-x-[1px] top-0 bottom-3 rounded-pui-full bg-pui-muted-foreground")} />
          <span className={cn(blockReset, "absolute bottom-0 left-1/2 h-4 w-2.5 -translate-x-1/2 rounded-[2px] bg-pui-foreground")} />
        </motion.div>
        <div className={cn(blockReset, "relative overflow-hidden rounded-pui-md shadow-lg ring-1 ring-pui-border")} style={{ width: s, height: s }}>
          {art}
          <motion.button
            type="button"
            aria-pressed={playing}
            aria-label={`${playing ? "Pause" : "Play"} ${title}${artist ? ` by ${artist}` : ""}`}
            onClick={toggle}
            whileTap={reduced ? undefined : { scale: 0.9 }}
            transition={springs.press}
            className={cn(
              controlReset,
              focusRing,
              "absolute bottom-2 right-2 grid size-11 cursor-pointer place-items-center rounded-pui-full bg-pui-background text-pui-foreground shadow-md transition-colors hover:bg-pui-muted",
            )}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className={cn(blockReset, "size-4")} fill="currentColor">
              {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 2.5v11l9-5.5z" />}
            </svg>
          </motion.button>
        </div>
      </div>
      <div className={cn(blockReset, "min-w-0")} style={{ width: s }}>
        <p className={cn(blockReset, "truncate text-sm font-semibold text-pui-foreground")}>{title}</p>
        {artist ? <p className={cn(blockReset, "truncate text-xs text-pui-muted-foreground")}>{artist}</p> : null}
      </div>
      {len ? (
        <div className={cn(blockReset, "flex items-center gap-2 text-[11px] tabular-nums text-pui-muted-foreground")}>
          <span className={cn(blockReset, "w-8")}>{time(pos)}</span>
          <input
            id={seekId}
            type="range"
            min={0}
            max={Math.floor(len)}
            step={1}
            value={Math.floor(pos)}
            aria-label={`Seek ${title}`}
            aria-valuetext={`${time(pos)} of ${time(len)}`}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              seek(v);
              onSeek?.(v);
            }}
            className={cn(controlReset, focusRing, "h-1.5 min-w-0 flex-1 cursor-pointer appearance-auto rounded-pui-full accent-pui-primary")}
          />
          <span className={cn(blockReset, "w-8 text-right")}>{time(len)}</span>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className={cn(blockReset, "sr-only")}>
        {playing ? `Playing ${title}${artist ? ` by ${artist}` : ""}` : ""}
      </span>
    </div>
  );
});
