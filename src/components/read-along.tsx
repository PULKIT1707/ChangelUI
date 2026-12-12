"use client";
import { motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/compose";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface ReadAlongWord {
  text: string;
  /** Seconds. */
  start: number;
  end: number;
}

export interface ReadAlongCue {
  /** Seconds. */
  start: number;
  end: number;
  text: string;
  /** Who is speaking; shown when it changes. */
  speaker?: string;
  /** Word timings. Left out, they're estimated from word length across the cue. */
  words?: ReadAlongWord[];
}

export interface ReadAlongProps extends React.HTMLAttributes<HTMLDivElement> {
  cues: ReadAlongCue[];
  /** The media's current time in seconds. */
  time: number;
  /** Called with a time when someone clicks a word or picks a cue. Seek your media there. */
  onSeek?: (time: number) => void;
  /** Keep the current cue in view while playing. Pauses for 4 s after someone scrolls. Default true. */
  autoScroll?: boolean;
  /** Show start times next to each cue. Default true. */
  timestamps?: boolean;
  /** Default "md". */
  size?: "sm" | "md" | "lg";
  /** Region label. Default "Transcript". */
  label?: string;
}

const sizes = { sm: "text-sm leading-7", md: "text-base leading-8", lg: "text-lg leading-9" } as const;

/** Splits a cue into words with timings weighted by length (punctuation counts as a short pause). */
export function estimateWordTimings(cue: Pick<ReadAlongCue, "start" | "end" | "text">): ReadAlongWord[] {
  const parts = cue.text.split(/\s+/).filter(Boolean);
  const weights = parts.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "").length + (/[.,;:!?]$/.test(w) ? 2 : 0) + 1);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const span = Math.max(0, cue.end - cue.start);
  let at = cue.start;
  return parts.map((text, i) => {
    const length = (span * weights[i]!) / total;
    const word = { text, start: at, end: at + length };
    at += length;
    return word;
  });
}

function formatTimestamp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** A cue is a button when it can seek (Enter plays from its start), plain text otherwise. */
function CueBody({ interactive, onClick, className, children }: { interactive: boolean; onClick: (event: React.MouseEvent<HTMLElement>) => void; className: string; children: React.ReactNode }) {
  return interactive ? (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  ) : (
    <div className={className}>{children}</div>
  );
}

/**
 * A transcript that reads along with audio or video: the spoken word is highlighted by a pill that
 * glides from word to word, finished text stays full ink while upcoming text is muted, the current
 * cue scrolls into view (and backs off while someone scrolls), and clicking any word seeks there.
 * Works from plain caption cues: word timings are estimated when they aren't provided.
 */
export const ReadAlong = React.forwardRef<HTMLDivElement, ReadAlongProps>(function ReadAlong(
  { cues, time, onSeek, autoScroll = true, timestamps = true, size = "md", label = "Transcript", className, onWheel, onTouchMove, ...props },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const cueRefs = React.useRef<Array<HTMLElement | null>>([]);
  const userScrollAt = React.useRef(0);
  const pillId = React.useId();

  const timed = React.useMemo(() => cues.map((cue) => (cue.words?.length ? cue.words : estimateWordTimings(cue))), [cues]);
  const activeCue = cues.findIndex((cue) => time >= cue.start && time < cue.end);
  const activeWord = activeCue >= 0 ? timed[activeCue]!.findIndex((w) => time >= w.start && time < w.end) : -1;

  React.useEffect(() => {
    const root = rootRef.current;
    const el = activeCue >= 0 ? cueRefs.current[activeCue] : null;
    if (!autoScroll || !root || !el || root.scrollHeight <= root.clientHeight) return;
    if (Date.now() - userScrollAt.current < 4000) return;
    // Scroll the transcript box only, never the page: keep the cue in the upper third.
    const top = el.offsetTop - root.offsetTop - root.clientHeight / 3;
    root.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
  }, [activeCue, autoScroll, reduced]);

  const markUserScroll = () => {
    userScrollAt.current = Date.now();
  };

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      role="region"
      aria-label={label}
      data-active-cue={activeCue}
      onWheel={(event) => {
        markUserScroll();
        onWheel?.(event);
      }}
      onTouchMove={(event) => {
        markUserScroll();
        onTouchMove?.(event);
      }}
      {...props}
      className={cn(blockReset, "relative overflow-y-auto overscroll-contain rounded-pui-xl text-pui-foreground", sizes[size], className)}
    >
      <ol className={cn(listReset, "flex flex-col gap-1")}>
        {cues.map((cue, ci) => {
          const state = ci === activeCue ? "active" : time >= cue.end ? "past" : "upcoming";
          const showSpeaker = cue.speaker && cue.speaker !== cues[ci - 1]?.speaker;
          return (
            <li
              key={`${cue.start}-${ci}`}
              ref={(node) => {
                cueRefs.current[ci] = node;
              }}
              data-state={state}
              aria-current={state === "active" ? "true" : undefined}
              className={cn(blockReset, "flex flex-col")}
            >
              {showSpeaker ? (
                <span className={cn(blockReset, "px-2 pt-2 text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase")}>{cue.speaker}</span>
              ) : null}
              <CueBody
                interactive={Boolean(onSeek)}
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  const word = (event.target as HTMLElement).closest<HTMLElement>("[data-word-start]");
                  onSeek?.(word ? Number(word.dataset.wordStart) : cue.start);
                }}
                className={cn(
                  onSeek ? cn(controlReset, focusRing, "cursor-pointer text-left") : blockReset,
                  "grid w-full gap-x-3 rounded-pui-lg px-2 py-1 transition-colors duration-(--pui-duration-base)",
                  timestamps ? "grid-cols-[3.25rem_1fr]" : "grid-cols-1",
                  state === "active" ? "bg-pui-primary/6" : onSeek ? "hover:bg-pui-muted/60" : "",
                )}
              >
                {timestamps ? (
                  <span
                    className={cn(
                      blockReset,
                      "pt-[0.35em] font-mono text-xs leading-5 tabular-nums",
                      state === "active" ? "text-pui-primary-text" : "text-pui-muted-foreground",
                    )}
                  >
                    {formatTimestamp(cue.start)}
                  </span>
                ) : null}
                <span className={cn(blockReset, "block min-w-0")}>
                  {timed[ci]!.map((word, wi) => {
                    const current = ci === activeCue && wi === activeWord;
                    const spoken = state === "past" || (ci === activeCue && word.end <= time);
                    return (
                      <React.Fragment key={wi}>
                        <span
                          data-word-start={word.start + 0.001}
                          data-word-state={current ? "current" : spoken ? "spoken" : "upcoming"}
                          className={cn(
                            blockReset,
                            "relative inline-block transition-colors duration-(--pui-duration-fast)",
                            onSeek ? "hover:underline hover:decoration-pui-primary/50 hover:underline-offset-4" : "",
                            current
                              ? "text-pui-primary-foreground"
                              : spoken
                                ? "text-pui-foreground"
                                : state === "active"
                                  ? "text-pui-foreground/55"
                                  : "text-pui-muted-foreground",
                          )}
                        >
                          {current ? (
                            <motion.span
                              layoutId={reduced ? undefined : pillId}
                              aria-hidden="true"
                              transition={springs.snappy}
                              className={cn(blockReset, "absolute -inset-x-1 inset-y-[0.12em] rounded-pui-sm bg-pui-primary")}
                            />
                          ) : null}
                          <span className={cn(blockReset, "relative")}>{word.text}</span>
                        </span>{" "}
                      </React.Fragment>
                    );
                  })}
                </span>
              </CueBody>
            </li>
          );
        })}
      </ol>
    </div>
  );
});
