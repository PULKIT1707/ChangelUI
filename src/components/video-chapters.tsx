"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface VideoChapter {
  /** Seconds from the start of the media. */
  start: number;
  title: string;
  /** Image URL shown in the hover preview and the chapter list. */
  thumbnail?: string;
}

export interface VideoChaptersState {
  /** The chapter under the playhead, or undefined before the first one starts. */
  chapter: VideoChapter | undefined;
  /** Its index in `chapters`, -1 when there is none. */
  index: number;
  /** Current time in seconds. */
  time: number;
  /** 0..1 through the current chapter. */
  progress: number;
  playing: boolean;
}

export interface VideoChaptersProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "children" | "onPlay" | "onPause" | "onEnded"> {
  /** Media URL, played by a native video element (audio-only files play too). */
  src?: string;
  poster?: string;
  /** Chapters in any order; each one runs until the next starts. */
  chapters: readonly VideoChapter[];
  /** Seconds, used before the file's metadata loads (and on the server). */
  duration?: number;
  /** Drawn over the media, e.g. slides that follow the chapter. A function gets the playback state. */
  children?: React.ReactNode | ((state: VideoChaptersState) => React.ReactNode);
  /** "side" puts the chapter list beside the media on wide containers, "stack" always below, "none" hides it. Default "side". */
  list?: "side" | "stack" | "none";
  /** Seconds the arrow keys seek. Default 5. */
  step?: number;
  /** Accessible name of the seek slider. Default "Seek". */
  label?: string;
  /** Accessible name of the chapter list. Default "Chapters". */
  listLabel?: string;
  /** Default "metadata". */
  preload?: "none" | "metadata" | "auto";
  /** WebVTT captions URL, added as a captions track. */
  captions?: string;
  /** Language of `captions`. Default "en". */
  captionsLang?: string;
  /** Called with the new chapter index whenever the playhead crosses into another chapter. */
  onChapterChange?: (index: number) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  /** Default "primary". */
  tone?: Tone;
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
  const secs = `${sec} second${sec === 1 ? "" : "s"}`;
  return m > 0 ? `${m} minute${m === 1 ? "" : "s"} ${secs}` : secs;
};

const short = (s: number) => {
  const t = Math.max(0, Math.round(s));
  return t >= 60 ? `${Math.round(t / 60)} min` : `${t} s`;
};

/**
 * A video player whose seek bar is cut into chapters. Each segment fills as it plays and lifts on
 * hover with the chapter's title, time and thumbnail; a chip over the picture names the current
 * chapter; Page Up / Page Down jump between chapters; and a chapter list beside or below the
 * media highlights where you are, shows progress through it and jumps on click. Drives a native
 * video element, so formats, captions and fullscreen stay native.
 */
export const VideoChapters = React.forwardRef<HTMLDivElement, VideoChaptersProps>(function VideoChapters(
  {
    src,
    poster,
    chapters: chaptersProp,
    duration: durationProp,
    children,
    list = "side",
    step = 5,
    label = "Seek",
    listLabel = "Chapters",
    preload = "metadata",
    captions,
    captionsLang = "en",
    onChapterChange,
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
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const draggingRef = React.useRef(false);
  const highlightId = React.useId();
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [loaded, setLoaded] = React.useState<number | null>(null);
  const [hover, setHover] = React.useState<number | null>(null);

  const chapters = React.useMemo(() => [...chaptersProp].sort((a, b) => a.start - b.start), [chaptersProp]);
  const lastStart = chapters[chapters.length - 1]?.start ?? 0;
  const duration = loaded ?? durationProp ?? Math.max(lastStart + 1, lastStart * 1.15);
  const spans = chapters.map((c, i) => {
    const end = Math.max(c.start, Math.min(duration, chapters[i + 1]?.start ?? duration));
    return { ...c, end, length: Math.max(0, end - c.start) };
  });
  const indexAt = (t: number) => {
    let found = -1;
    for (let i = 0; i < spans.length; i++) if (t >= spans[i]!.start) found = i;
    return found;
  };
  const index = indexAt(time);
  const current = index >= 0 ? spans[index] : undefined;
  const progress = current && current.length > 0 ? Math.min(1, (time - current.start) / current.length) : 0;

  const changeRef = useLatestRef(onChapterChange);
  const seenIndex = React.useRef(index);
  React.useEffect(() => {
    if (seenIndex.current === index) return;
    seenIndex.current = index;
    changeRef.current?.(index);
  }, [index, changeRef]);

  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && !draggingRef.current) setTime(video.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seek = (seconds: number) => {
    const t = Math.min(duration, Math.max(0, seconds));
    setTime(t);
    const video = videoRef.current;
    if (video) {
      try {
        video.currentTime = t;
      } catch {
        // Not seekable yet (no metadata); the visual position still moves.
      }
    }
  };
  const toggle = () => {
    const video = videoRef.current;
    if (!video || !src) return;
    if (video.paused) Promise.resolve(video.play()).catch(() => setPlaying(false));
    else video.pause();
  };
  const jump = (to: number) => {
    const target = spans[Math.min(spans.length - 1, Math.max(0, to))];
    if (target) seek(target.start);
  };
  // Back from the first seconds of a chapter goes to the previous one, like a CD player.
  const prevChapter = () => jump(current && time - current.start < 2 ? index - 1 : index);
  const nextChapter = () => jump(index + 1);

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
    if (event.key === " " || event.key === "k" || event.key === "K") {
      event.preventDefault();
      toggle();
      return;
    }
    const actions: Record<string, () => void> = {
      ArrowRight: () => seek(time + step),
      ArrowUp: () => seek(time + step),
      ArrowLeft: () => seek(time - step),
      ArrowDown: () => seek(time - step),
      PageUp: nextChapter,
      PageDown: prevChapter,
      Home: () => seek(0),
      End: () => seek(duration),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const hoverTime = hover === null ? null : hover * duration;
  const hoverChapter = hoverTime === null ? undefined : spans[Math.max(0, indexAt(hoverTime))];
  const state: VideoChaptersState = { chapter: current, index, time, progress, playing };
  const overlay = typeof children === "function" ? children(state) : children;
  const valueText = current
    ? `Chapter ${index + 1} of ${spans.length}, ${current.title}: ${spoken(time)} of ${spoken(duration)}`
    : `${spoken(time)} of ${spoken(duration)}`;
  const iconButton = cn(
    controlReset,
    focusRing,
    "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted hover:text-pui-foreground disabled:cursor-not-allowed disabled:opacity-40",
  );

  return (
    <div
      ref={ref}
      data-tone={tone}
      data-playing={playing ? "" : undefined}
      data-chapter={index}
      {...props}
      className={cn(
        blockReset,
        "@container w-full min-w-0 overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-sm",
        toneClasses[tone],
        className,
      )}
    >
      <div className={cn(blockReset, "grid", list === "side" && "@3xl:grid-cols-[minmax(0,1fr)_18rem]")}>
        <div className={cn(blockReset, "flex min-w-0 flex-col")}>
          <div className={cn(blockReset, "relative aspect-video w-full overflow-hidden bg-pui-muted")}>
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              preload={preload}
              playsInline
              onClick={toggle}
              className={cn(blockReset, "absolute inset-0 size-full cursor-pointer object-cover")}
              onPlay={() => {
                setPlaying(true);
                onPlay?.();
              }}
              onPause={(e) => {
                setPlaying(false);
                setTime(e.currentTarget.currentTime);
                onPause?.();
              }}
              onEnded={() => {
                setPlaying(false);
                onEnded?.();
              }}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                if (Number.isFinite(d) && d > 0) setLoaded(d);
              }}
              onTimeUpdate={(e) => {
                if (!playing && !draggingRef.current) setTime(e.currentTarget.currentTime);
              }}
            >
              <track kind="captions" src={captions} srcLang={captionsLang} label="Captions" className={blockReset} />
            </video>
            {overlay ? <div className={cn(blockReset, "pointer-events-none absolute inset-0")}>{overlay}</div> : null}
            <div className={cn(blockReset, "pointer-events-none absolute top-3 left-3 max-w-[calc(100%-1.5rem)]")}>
              <AnimatePresence initial={false} mode="popLayout">
                {current ? (
                  <motion.span
                    key={index}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(4px)" }}
                    transition={reduced ? { duration: 0 } : springs.snappy}
                    className={cn(
                      blockReset,
                      "inline-flex max-w-full items-center gap-2 rounded-pui-full border border-pui-border/60 bg-pui-background/85 py-1 pr-3 pl-1 text-xs font-medium text-pui-foreground shadow-pui-sm backdrop-blur",
                    )}
                  >
                    <span className={cn(blockReset, "grid h-5 min-w-5 place-items-center rounded-full bg-(--pui-tone) px-1.5 text-[10px] font-semibold text-(--pui-tone-fg) tabular-nums")}>
                      {index + 1}
                    </span>
                    <span className={cn(blockReset, "truncate")}>{current.title}</span>
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
            {!playing && src ? (
              <button
                type="button"
                onClick={toggle}
                aria-label="Play"
                tabIndex={-1}
                className={cn(
                  controlReset,
                  "absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-(--pui-tone) text-(--pui-tone-fg) shadow-pui-lg transition-transform duration-(--pui-duration-fast) hover:scale-105",
                )}
              >
                <PlayIcon fill="currentColor" strokeWidth={1} className="size-6 translate-x-[2px]" />
              </button>
            ) : null}
          </div>

          <div className={cn(blockReset, "flex flex-col gap-1 px-3 pt-2 pb-3")}>
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.min(Math.round(duration), Math.round(time))}
              aria-valuetext={valueText}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={() => setHover(null)}
              onKeyDown={onKeyDown}
              className={cn(blockReset, focusRing, "relative flex h-6 w-full cursor-pointer touch-none items-center gap-[3px] rounded-pui-sm select-none")}
            >
              {spans.map((span, i) => {
                const fill = time >= span.end ? 1 : time <= span.start || span.length === 0 ? 0 : (time - span.start) / span.length;
                const lifted = hoverChapter === span && hover !== null;
                return (
                  <span
                    key={`${span.start}-${i}`}
                    aria-hidden="true"
                    className={cn(
                      blockReset,
                      "relative block overflow-hidden rounded-full bg-pui-muted-foreground/25 transition-[height] duration-(--pui-duration-fast)",
                      lifted || i === index ? "h-2" : "h-1.5",
                    )}
                    style={{ flexGrow: Math.max(span.length, duration * 0.004), flexBasis: 0 }}
                  >
                    <span
                      className={cn(blockReset, "absolute inset-0 block origin-left rounded-full bg-(--pui-tone)")}
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </span>
                );
              })}
              {hover !== null && hoverChapter ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    blockReset,
                    "pointer-events-none absolute bottom-full mb-2 flex w-40 -translate-x-1/2 flex-col overflow-hidden rounded-pui-md border border-pui-border bg-pui-surface text-pui-surface-foreground shadow-pui-md",
                  )}
                  style={{ left: `clamp(5rem, ${hover * 100}%, calc(100% - 5rem))` }}
                >
                  {hoverChapter.thumbnail ? (
                    <img src={hoverChapter.thumbnail} alt="" className={cn(blockReset, "aspect-video w-full object-cover")} />
                  ) : null}
                  <span className={cn(blockReset, "flex items-baseline justify-between gap-2 px-2 py-1.5 text-xs")}>
                    <span className={cn(blockReset, "truncate font-medium")}>{hoverChapter.title}</span>
                    <span className={cn(blockReset, "shrink-0 text-pui-muted-foreground tabular-nums")}>{clock(hoverTime ?? 0)}</span>
                  </span>
                </span>
              ) : null}
            </div>
            <div className={cn(blockReset, "flex min-w-0 items-center gap-1")}>
              <motion.button
                type="button"
                onClick={toggle}
                disabled={!src}
                aria-label={playing ? "Pause" : "Play"}
                whileTap={reduced ? undefined : { scale: 0.9 }}
                transition={springs.press}
                className={cn(iconButton, "text-pui-foreground")}
              >
                {playing ? <PauseIcon fill="currentColor" strokeWidth={0} className="size-4" /> : <PlayIcon fill="currentColor" strokeWidth={1} className="size-4 translate-x-[1px]" />}
              </motion.button>
              <button type="button" onClick={prevChapter} disabled={spans.length === 0 || (index <= 0 && time < 2)} aria-label="Previous chapter" className={iconButton}>
                <ChevronLeftIcon className="size-4" />
              </button>
              <button type="button" onClick={nextChapter} disabled={index >= spans.length - 1} aria-label="Next chapter" className={iconButton}>
                <ChevronRightIcon className="size-4" />
              </button>
              <span className={cn(blockReset, "ml-1 shrink-0 text-xs text-pui-muted-foreground tabular-nums")}>
                {clock(time)} <span className={cn(blockReset, "opacity-60")}>/ {clock(duration)}</span>
              </span>
              {current ? (
                <span className={cn(blockReset, "ml-2 min-w-0 truncate text-xs font-medium")} aria-live="polite">
                  {current.title}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {list !== "none" ? (
          <nav
            aria-label={listLabel}
            className={cn(
              blockReset,
              "min-w-0 border-t border-pui-border",
              list === "side" && "@3xl:max-h-full @3xl:overflow-y-auto @3xl:border-t-0 @3xl:border-l",
            )}
          >
            <ol className={cn(listReset, "flex flex-col gap-0.5 p-2")}>
              {spans.map((span, i) => {
                const active = i === index;
                return (
                  <li key={`${span.start}-${i}`} className={cn(blockReset, "relative")}>
                    {active ? (
                      <motion.span
                        layoutId={reduced ? undefined : highlightId}
                        aria-hidden="true"
                        transition={springs.snappy}
                        className={cn(blockReset, "absolute inset-0 block rounded-pui-lg bg-(--pui-tone)/10")}
                      />
                    ) : null}
                    <button
                      type="button"
                      aria-current={active ? "true" : undefined}
                      onClick={() => seek(span.start)}
                      className={cn(
                        controlReset,
                        focusRing,
                        "relative flex w-full cursor-pointer items-center gap-3 rounded-pui-lg p-2 text-left transition-colors duration-(--pui-duration-fast)",
                        !active && "hover:bg-pui-muted/60",
                      )}
                    >
                      {span.thumbnail ? (
                        <img src={span.thumbnail} alt="" className={cn(blockReset, "aspect-video w-16 shrink-0 rounded-pui-sm object-cover")} />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            blockReset,
                            "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
                            active ? "bg-(--pui-tone) text-(--pui-tone-fg)" : time >= span.end ? "bg-(--pui-tone)/15 text-(--pui-tone-text)" : "bg-pui-muted text-pui-muted-foreground",
                          )}
                        >
                          {i + 1}
                        </span>
                      )}
                      <span className={cn(blockReset, "flex min-w-0 flex-1 flex-col gap-0.5")}>
                        <span className={cn(blockReset, "truncate text-sm font-medium", active ? "text-(--pui-tone-text)" : "text-pui-foreground")}>{span.title}</span>
                        <span className={cn(blockReset, "text-xs text-pui-muted-foreground tabular-nums")}>
                          {clock(span.start)} · {short(span.length)}
                        </span>
                        {active ? (
                          <span aria-hidden="true" className={cn(blockReset, "mt-1 block h-0.5 overflow-hidden rounded-full bg-pui-muted-foreground/20")}>
                            <span className={cn(blockReset, "block h-full origin-left rounded-full bg-(--pui-tone)")} style={{ transform: `scaleX(${progress})` }} />
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}
      </div>
    </div>
  );
});
