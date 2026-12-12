"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { CircleCheckIcon, XIcon } from "../lib/icons";
import { springs } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";
export type NpsBand = "detractor" | "passive" | "promoter";
export interface NpsResponse {
  score: number;
  band: NpsBand;
  comment: string;
}
export interface NpsSurveyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit" | "defaultValue"> {
  /** Default "How likely are you to recommend us to a friend or colleague?". */
  question?: string;
  /** Default "Not likely". */
  lowLabel?: string;
  /** Default "Very likely". */
  highLabel?: string;
  /** Follow-up question per band; the defaults ask what went wrong, what is missing and what works. */
  followUp?: Partial<Record<NpsBand, string>>;
  /** Pre-selected score, e.g. from an email link. */
  defaultScore?: number;
  onSubmit?: (response: NpsResponse) => void;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Default "Thanks for the feedback". */
  thanksTitle?: string;
  /** Default "It goes straight to the team that builds this.". */
  thanksDescription?: string;
}
const FOLLOW_UP: Record<NpsBand, string> = {
  detractor: "Sorry to hear that. What disappointed you the most?",
  passive: "What would make it a 10 for you?",
  promoter: "Glad to hear it! What do you love most?",
};
const BAND_STYLE: Record<NpsBand, { on: string; strip: string }> = {
  detractor: { on: "bg-pui-danger text-pui-danger-foreground border-pui-danger", strip: "bg-pui-danger" },
  passive: { on: "bg-pui-warning text-pui-warning-foreground border-pui-warning", strip: "bg-pui-warning" },
  promoter: { on: "bg-pui-success text-pui-success-foreground border-pui-success", strip: "bg-pui-success" },
};
function npsBand(score: number): NpsBand {
  return score <= 6 ? "detractor" : score <= 8 ? "passive" : "promoter";
}
const SCORES = Array.from({ length: 11 }, (_, i) => i);
/**
 * Net Promoter Score prompt: an 0-10 radio scale with roving arrow-key and number-key input, a
 * colour band that reveals detractor / passive / promoter only after you choose, a follow-up
 * question that adapts to the band and slides open, and a thank-you state.
 */
export const NpsSurvey = React.forwardRef<HTMLDivElement, NpsSurveyProps>(function NpsSurvey(
  {
    question = "How likely are you to recommend us to a friend or colleague?",
    lowLabel = "Not likely",
    highLabel = "Very likely",
    followUp,
    defaultScore,
    onSubmit,
    onDismiss,
    thanksTitle = "Thanks for the feedback",
    thanksDescription = "It goes straight to the team that builds this.",
    className,
    ...props
  },
  ref,
) {
  const reduced = usePrefersReducedMotion();
  const id = React.useId();
  const [score, setScore] = React.useState<number | null>(defaultScore ?? null);
  const [comment, setComment] = React.useState("");
  const [done, setDone] = React.useState(false);
  const buttons = React.useRef<Array<HTMLButtonElement | null>>([]);
  const band = score === null ? null : npsBand(score);
  const pick = (n: number, focus = false) => {
    const next = Math.max(0, Math.min(10, n));
    setScore(next);
    if (focus) buttons.current[next]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const cur = score ?? 0;
    const keys: Record<string, number> = { ArrowRight: cur + 1, ArrowUp: cur + 1, ArrowLeft: cur - 1, ArrowDown: cur - 1, Home: 0, End: 10 };
    const target = keys[e.key] ?? (/^[0-9]$/.test(e.key) ? Number(e.key) : undefined);
    if (target === undefined) return;
    e.preventDefault();
    pick(score === null && e.key.startsWith("Arrow") ? 0 : target, true);
  };
  const fade = reduced ? { duration: 0 } : springs.layout;
  return (
    <div
      ref={ref}
      {...props}
      data-state={done ? "done" : band ?? "idle"}
      className={cn(blockReset, "relative w-full max-w-lg overflow-hidden rounded-pui-xl border border-pui-border bg-pui-surface p-5 text-pui-surface-foreground shadow-sm", className)}
    >
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss survey"
          className={cn(controlReset, focusRing, "absolute right-3 top-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-pui-md text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground")}
        >
          <XIcon className={cn(blockReset, "size-4")} />
        </button>
      ) : null}
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            role="status"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={fade}
            className={cn(blockReset, "flex flex-col items-center gap-2 py-4 text-center")}
          >
            <motion.span initial={reduced ? false : { scale: 0.4 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : springs.bouncy} className={cn(blockReset, "inline-flex text-pui-success-text")}>
              <CircleCheckIcon className={cn(blockReset, "size-10")} />
            </motion.span>
            <p className={cn(blockReset, "text-base font-semibold")}>{thanksTitle}</p>
            <p className={cn(blockReset, "text-sm text-pui-muted-foreground")}>{thanksDescription}</p>
          </motion.div>
        ) : (
          <motion.form
            key="ask"
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={fade}
            onSubmit={(e) => {
              e.preventDefault();
              if (score === null) return;
              onSubmit?.({ score, band: npsBand(score), comment: comment.trim() });
              setDone(true);
            }}
            className={cn(blockReset, "flex flex-col gap-3")}
          >
            <p id={`${id}-q`} className={cn(blockReset, "pr-8 text-sm font-semibold leading-snug")}>
              {question}
            </p>
            <div role="radiogroup" aria-labelledby={`${id}-q`} className={cn(blockReset, "grid grid-cols-11 gap-1")}>
              {SCORES.map((n) => {
                const on = score === n;
                return (
                  <button
                    key={n}
                    ref={(el) => {
                      buttons.current[n] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={n === 0 ? `0, ${lowLabel}` : n === 10 ? `10, ${highLabel}` : String(n)}
                    tabIndex={on || (score === null && n === 0) ? 0 : -1}
                    onClick={() => pick(n)}
                    onKeyDown={onKeyDown}
                    className={cn(
                      controlReset,
                      focusRing,
                      "relative inline-flex h-9 min-w-0 cursor-pointer items-center justify-center rounded-pui-md border text-sm font-medium tabular-nums transition-colors",
                      on && band ? BAND_STYLE[band].on : "border-pui-border bg-pui-background text-pui-foreground hover:bg-pui-muted",
                    )}
                  >
                    <motion.span key={on ? "on" : "off"} initial={reduced || !on ? false : { scale: 0.6 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : springs.bouncy} className={cn(blockReset, "inline-block")}>
                      {n}
                    </motion.span>
                  </button>
                );
              })}
            </div>
            <div aria-hidden="true" className={cn(blockReset, "grid grid-cols-11 gap-1")}>
              {SCORES.map((n) => {
                const b = npsBand(n);
                return <span key={n} className={cn(blockReset, "h-1 rounded-pui-full transition-[background-color,opacity] duration-(--pui-duration-base)", band ? BAND_STYLE[b].strip : "bg-pui-muted", band && b !== band && "opacity-25")} />;
              })}
            </div>
            <div aria-hidden="true" className={cn(blockReset, "flex justify-between text-xs text-pui-muted-foreground")}>
              <span>{lowLabel}</span>
              <span>{highLabel}</span>
            </div>
            <AnimatePresence initial={false}>
              {band ? (
                <motion.div
                  key="follow"
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduced ? undefined : { height: 0, opacity: 0 }}
                  transition={fade}
                  className={cn(blockReset, "overflow-hidden")}
                >
                  <div className={cn(blockReset, "flex flex-col gap-2 pt-1")}>
                    <label htmlFor={`${id}-c`} className={cn(blockReset, "text-sm text-pui-foreground")}>
                      {followUp?.[band] ?? FOLLOW_UP[band]}
                    </label>
                    <textarea
                      id={`${id}-c`}
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.currentTarget.value)}
                      placeholder="Optional"
                      className={cn(controlReset, focusRing, "w-full resize-none rounded-pui-md border border-pui-input bg-pui-background px-3 py-2 text-sm text-pui-foreground placeholder:text-pui-muted-foreground")}
                    />
                    <div className={cn(blockReset, "flex justify-end")}>
                      <button type="submit" className={cn(controlReset, focusRing, "inline-flex h-9 cursor-pointer items-center rounded-pui-md bg-pui-primary px-4 text-sm font-medium text-pui-primary-foreground hover:opacity-90")}>
                        Send feedback
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
});
