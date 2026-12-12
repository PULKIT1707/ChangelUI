"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import * as React from "react";
import { useControllableState } from "../hooks/use-controllable-state";
import { burst } from "../lib/burst";
import { cn } from "../lib/cn";
import { CheckIcon, RotateCcwIcon } from "../lib/icons";
import { durations, easings, springs } from "../lib/motion";
import { blockReset, controlReset, focusRing, listReset } from "../lib/styles";
import { toneClasses } from "../lib/tone";
import type { MotionSafeHTMLProps, Tone } from "../lib/types";
import { useMinuteClock } from "../lib/use-minute-clock";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface PollOption {
  id: string;
  label: React.ReactNode;
  /** Votes from everyone else. The viewer's own vote is added on top. Default 0. */
  votes?: number;
  /** Leading visual: an emoji, icon or small image. */
  icon?: React.ReactNode;
}

export interface PollLabels {
  /** Default "votes". */
  votes: string;
  /** Default "vote". */
  vote: string;
  /** Screen reader prefix on each option before voting. Default "Vote for". */
  voteFor: string;
  /** Default "Your vote". */
  yourVote: string;
  /** Default "Undo vote". */
  undo: string;
  /** Default "Final results". */
  closed: string;
  /** Default "Ends in". */
  endsIn: string;
  /** Marks the winning answer once the poll closes. Default "Top answer". */
  top: string;
}

export interface PollProps extends Omit<MotionSafeHTMLProps<HTMLDivElement>, "defaultValue" | "onChange" | "results"> {
  question: React.ReactNode;
  options: readonly PollOption[];
  /** The viewer's vote (an option id), or null before they vote. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /**
   * "after-vote" (default) hides the numbers until the viewer votes, so the current leader does not
   * sway their answer. "always" shows live bars and lets people vote by pressing a bar.
   */
  results?: "after-vote" | "always";
  /** Show an Undo vote button while the poll is open. Default true. */
  allowUndo?: boolean;
  /** When voting ends: an ISO instant, epoch ms or a Date. */
  closesAt?: string | number | Date;
  /** End voting now and show the final results. */
  closed?: boolean;
  /** Bars and the chosen answer. Default "primary". */
  tone?: Tone;
  /** BCP 47 tag for the vote count. Default "en-US". */
  locale?: string;
  /** Extra line in the footer, such as "Anonymous" or the author. */
  footer?: React.ReactNode;
  labels?: Partial<PollLabels>;
}

const DEFAULT_LABELS: PollLabels = {
  votes: "votes",
  vote: "vote",
  voteFor: "Vote for",
  yourVote: "Your vote",
  undo: "Undo vote",
  closed: "Final results",
  endsIn: "Ends in",
  top: "Top answer",
};

/** Whole percents that always add up to 100 (largest remainder), so the bars never claim 101%. */
function percents(counts: readonly number[]): number[] {
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (total <= 0) return counts.map(() => 0);
  const raw = counts.map((n) => (n / total) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((sum, n) => sum + n, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    out[i] = (out[i] ?? 0) + 1;
    left--;
  }
  return out;
}

function toTime(value: string | number | Date | undefined): number | null {
  if (value === undefined) return null;
  const t = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(t) ? t : null;
}

function shortLeft(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${m}m`;
}

function plain(node: React.ReactNode): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

/** A percent that counts to its new value. Motion writes the text, so React never fights it. */
function Percent({ value, from, delay, reduced }: { value: number; from: number | null; delay: number; reduced: boolean }) {
  const mv = useMotionValue(from ?? value);
  const text = useTransform(mv, (v) => `${Math.round(v)}%`);
  React.useEffect(() => {
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 0.7, ease: easings.out, delay });
    return () => controls.stop();
  }, [mv, value, delay, reduced]);
  return <motion.span className={cn(blockReset, "inline-block min-w-[2.75em] text-end")}>{text}</motion.span>;
}

/**
 * A one-question poll that morphs from answer buttons into result bars the moment you vote. Your
 * answer is counted at once and marked with a check, bars grow and percents count up (always adding
 * to 100), the leader is highlighted, and a polite status says who leads. Numbers stay hidden until
 * you vote so they cannot sway you, or show live with `results="always"`. Undo is a click away while
 * the poll is open, and a close time counts down, then locks in the final results.
 */
export const Poll = React.forwardRef<HTMLDivElement, PollProps>(function Poll(
  {
    question,
    options,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    results = "after-vote",
    allowUndo = true,
    closesAt,
    closed: closedProp = false,
    tone = "primary",
    locale = "en-US",
    footer,
    labels,
    className,
    ...props
  },
  ref,
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const uid = React.useId();
  const questionId = `${uid}-q`;
  const now = useMinuteClock();
  const [value, setValue] = useControllableState<string | null>({ value: valueProp, defaultValue, onChange: onValueChange, name: "value" });
  const [message, setMessage] = React.useState("");
  // Bars grow from zero only when the viewer's own vote reveals them; results shown on first render
  // (server HTML, a returning voter) appear at their final size.
  const [revealKey, setRevealKey] = React.useState(0);
  const indicatorRefs = React.useRef(new Map<string, HTMLSpanElement>());

  const deadline = toTime(closesAt);
  const left = deadline === null || now === null ? null : deadline - now;
  const closed = closedProp || (left !== null && left <= 0);
  const mine = options.find((o) => o.id === value) ?? null;
  const voted = mine !== null;
  const showResults = voted || closed || results === "always";
  const canVote = !closed && !voted;

  const counts = options.map((o) => Math.max(0, o.votes ?? 0) + (o.id === mine?.id ? 1 : 0));
  const total = counts.reduce((sum, n) => sum + n, 0);
  const pcts = percents(counts);
  const best = Math.max(0, ...counts);
  const nf = new Intl.NumberFormat(locale);
  const phase = closed ? "closed" : voted ? "voted" : "open";

  const vote = (option: PollOption, index: number) => {
    if (!canVote) return;
    setValue(option.id);
    setRevealKey((k) => k + 1);
    const nextCounts = counts.map((n, i) => (i === index ? n + 1 : n));
    const nextPcts = percents(nextCounts);
    const top = nextCounts.indexOf(Math.max(...nextCounts));
    const chosen = plain(option.label);
    const leader = plain(options[top]?.label);
    setMessage(
      `${chosen ? `Voted for ${chosen}.` : "Vote counted."} ${top === index ? "It leads" : leader ? `${leader} leads` : "The leader has"} with ${nextPcts[top] ?? 0}%.`,
    );
    const host = indicatorRefs.current.get(option.id);
    if (host && !reduced) {
      requestAnimationFrame(() =>
        burst(host, {
          x: host.offsetWidth / 2,
          y: host.offsetHeight / 2,
          count: 10,
          colors: ["var(--pui-tone)", "var(--pui-warning)", "var(--pui-success)"],
          shape: "circle",
          distance: [18, 34],
          size: [3, 5],
          duration: 0.6,
          gravity: 0,
        }),
      );
    }
  };

  const undo = () => {
    setValue(null);
    setMessage("Vote removed.");
  };

  const chip =
    closed ? (
      <span className={cn(blockReset, "font-medium text-pui-foreground")}>{text.closed}</span>
    ) : left !== null ? (
      <span className={cn(blockReset, "tabular-nums")}>{`${text.endsIn} ${shortLeft(left)}`}</span>
    ) : null;

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={questionId}
      data-state={phase}
      data-results={showResults ? "" : undefined}
      data-tone={tone}
      {...props}
      className={cn(
        blockReset,
        "flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-surface p-4 text-pui-surface-foreground shadow-pui-xs",
        toneClasses[tone],
        className,
      )}
    >
      <div id={questionId} className={cn(blockReset, "text-[15px] leading-6 font-semibold text-pui-foreground text-pretty")}>
        {question}
      </div>
      <ul className={cn(listReset, "flex flex-col gap-2")}>
        {options.map((option, i) => {
          const isMine = option.id === mine?.id;
          const isTop = showResults && total > 0 && counts[i] === best;
          const pct = pcts[i] ?? 0;
          const count = counts[i] ?? 0;
          const interactive = canVote;
          const rowClass = cn(
            "relative isolate flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-pui-lg px-3.5 py-2 text-start text-sm transition-[border-color,background-color] duration-(--pui-duration-base)",
            showResults ? "border border-transparent bg-pui-muted/50" : "border border-pui-border bg-pui-surface",
            interactive &&
              (showResults
                ? "cursor-pointer hover:border-(--pui-tone)/45"
                : "cursor-pointer hover:border-(--pui-tone)/55 hover:bg-(--pui-tone)/6"),
          );
          const inner = (
            <>
              {showResults ? (
                <motion.span
                  key={`fill-${revealKey}`}
                  aria-hidden="true"
                  data-pui-poll-fill=""
                  className={cn(
                    blockReset,
                    "pointer-events-none absolute inset-y-0 left-0 -z-10 rounded-[inherit]",
                    isMine ? "bg-(--pui-tone)/28" : isTop ? "bg-(--pui-tone)/16" : "bg-pui-foreground/10",
                  )}
                  initial={revealKey > 0 && !reduced ? { width: "0%" } : false}
                  animate={{ width: `${pct}%` }}
                  transition={reduced ? { duration: 0 } : { ...springs.smooth, delay: revealKey > 0 ? i * 0.05 : 0 }}
                />
              ) : null}
              <span
                ref={(el) => {
                  if (el) indicatorRefs.current.set(option.id, el);
                  else indicatorRefs.current.delete(option.id);
                }}
                aria-hidden="true"
                className={cn(blockReset, "relative grid size-5 shrink-0 place-items-center")}
              >
                {isMine ? (
                  <motion.span
                    className={cn(blockReset, "grid size-5 place-items-center rounded-full bg-(--pui-tone) text-(--pui-tone-fg)")}
                    initial={reduced ? false : { scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={springs.bouncy}
                  >
                    <CheckIcon className="size-3.5" />
                  </motion.span>
                ) : showResults && !canVote ? null : (
                  <span
                    className={cn(
                      blockReset,
                      "size-4.5 rounded-full border-2 border-pui-border transition-colors duration-(--pui-duration-fast) group-hover/poll-row:border-(--pui-tone)/70",
                    )}
                  />
                )}
              </span>
              {option.icon ? (
                <span aria-hidden="true" className={cn(blockReset, "flex shrink-0 items-center text-base leading-none [&_svg]:size-4")}>
                  {option.icon}
                </span>
              ) : null}
              <span className={cn(blockReset, "min-w-0 flex-1")}>
                {canVote && !showResults ? (
                  <>
                    <span className={cn(blockReset, "sr-only")}>{text.voteFor}</span>{" "}
                  </>
                ) : null}
                <span className={cn(blockReset, isTop ? "font-semibold text-pui-foreground" : "font-medium text-pui-foreground")}>{option.label}</span>
                {closed && isTop ? (
                  <span
                    className={cn(
                      blockReset,
                      "ms-2 inline-flex translate-y-[-1px] items-center rounded-pui-full bg-(--pui-tone)/14 px-1.5 py-px align-middle text-[10px] font-semibold tracking-wide text-(--pui-tone-text) uppercase",
                    )}
                  >
                    {text.top}
                  </span>
                ) : null}
                {isMine ? <span className={cn(blockReset, "sr-only")}>{`, ${text.yourVote}`}</span> : null}
              </span>
              {showResults ? (
                <span className={cn(blockReset, "shrink-0 text-sm tabular-nums", isTop ? "font-semibold text-pui-foreground" : "text-pui-muted-foreground")}>
                  {/* The counting digits are visual; screen readers get the final numbers at once. */}
                  <span aria-hidden="true" className={cn(blockReset)}>
                    <Percent key={`pct-${revealKey}`} value={pct} from={revealKey > 0 ? 0 : null} delay={revealKey > 0 ? i * 0.05 : 0} reduced={reduced} />
                  </span>
                  <span className={cn(blockReset, "sr-only")}>{`, ${pct}%, ${nf.format(count)} ${count === 1 ? text.vote : text.votes}`}</span>
                </span>
              ) : null}
            </>
          );
          return (
            <li key={option.id} className={cn(blockReset, "flex")}>
              {interactive ? (
                <motion.button
                  type="button"
                  onClick={() => vote(option, i)}
                  className={cn(controlReset, focusRing, "group/poll-row", rowClass)}
                  whileTap={reduced ? undefined : { scale: 0.985 }}
                  transition={springs.press}
                >
                  {inner}
                </motion.button>
              ) : (
                <div className={cn(blockReset, rowClass)} data-mine={isMine ? "" : undefined} data-top={isTop ? "" : undefined}>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className={cn(blockReset, "flex min-h-7 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-pui-muted-foreground")}>
        <span className={cn(blockReset, "tabular-nums")}>{`${nf.format(total)} ${total === 1 ? text.vote : text.votes}`}</span>
        {chip ? (
          <>
            <span aria-hidden="true" className={cn(blockReset)}>
              ·
            </span>
            {chip}
          </>
        ) : null}
        {footer ? (
          <>
            <span aria-hidden="true" className={cn(blockReset)}>
              ·
            </span>
            <span className={cn(blockReset)}>{footer}</span>
          </>
        ) : null}
        {allowUndo && voted && !closed ? (
          <motion.button
            type="button"
            onClick={undo}
            initial={reduced ? false : { opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: durations.base, ease: easings.out }}
            className={cn(
              controlReset,
              focusRing,
              "ms-auto inline-flex h-7 cursor-pointer items-center gap-1 rounded-pui-md px-2 font-medium text-pui-muted-foreground transition-colors duration-(--pui-duration-fast) hover:bg-pui-muted hover:text-pui-foreground",
            )}
          >
            <RotateCcwIcon className="size-3.5" />
            {text.undo}
          </motion.button>
        ) : null}
      </div>
      <span role="status" className={cn(blockReset, "sr-only")}>
        {message}
      </span>
    </div>
  );
});
